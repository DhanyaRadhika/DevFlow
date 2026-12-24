
package com.devflow.service;

import com.devflow.dto.AuthResponse;
import com.devflow.dto.LoginRequest;
import com.devflow.dto.RegisterRequest;
import com.devflow.dto.ChangePasswordRequest;

import com.devflow.entity.User;
import com.devflow.entity.UserRole;
import com.devflow.entity.ApprovalStatus;

import com.devflow.repository.UserRepository;
import com.devflow.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // REGISTER USER
    public AuthResponse register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered!");
        }

        UserRole requestedRole = request.getRole();

        if (requestedRole == null ||
                requestedRole == UserRole.ADMIN) {
            throw new RuntimeException(
                    "Invalid role selected. Admin registration is not allowed."
            );
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        user.setRole(requestedRole);
        user.setApprovalStatus(ApprovalStatus.PENDING);

        User savedUser = userRepository.save(user);

        // Do not generate a JWT until Admin approval.
        return new AuthResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getApprovalStatus(),
                null
        );
    }

    // LOGIN USER
    public AuthResponse login(LoginRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password"
                        ));

        if (user.getPassword() == null ||
                !passwordEncoder.matches(
                        request.getPassword(),
                        user.getPassword())) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        if (user.getApprovalStatus() == ApprovalStatus.PENDING) {
            throw new RuntimeException(
                    "Access in review. Please wait for Admin approval."
            );
        }

        if (user.getApprovalStatus() == ApprovalStatus.REJECTED) {
            throw new RuntimeException(
                    "Permission denied. Your registration was rejected."
            );
        }

        if (user.getApprovalStatus() != ApprovalStatus.APPROVED) {
            throw new RuntimeException(
                    "Your account approval status is invalid."
            );
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getApprovalStatus(),
                token
        );
    }

    // CHANGE PASSWORD
    public void changePassword(
            String email,
            ChangePasswordRequest request) {

        User user = userRepository.findByEmail(
                email.trim().toLowerCase()
        ).orElseThrow(() ->
                new RuntimeException("User not found"));

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword())) {

            throw new RuntimeException(
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword())) {

            throw new RuntimeException(
                    "New password must be different from current password"
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);
    }
}
