
package com.devflow.security;

import com.devflow.entity.User;
import com.devflow.entity.ApprovalStatus;
import com.devflow.repository.UserRepository;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        User user = userRepository.findByEmail(
                email.trim().toLowerCase()
        ).orElseThrow(() ->
                new UsernameNotFoundException("User not found"));

        if (user.getApprovalStatus() != ApprovalStatus.APPROVED) {
            throw new UsernameNotFoundException(
                    "Account is not approved"
            );
        }

        if (user.getPassword() == null) {
            throw new UsernameNotFoundException(
                    "Password setup is required for this account");
        }

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
    }
}
