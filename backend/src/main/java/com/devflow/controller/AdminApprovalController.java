
package com.devflow.controller;

import com.devflow.entity.Activity;
import com.devflow.entity.User;
import com.devflow.entity.ApprovalStatus;
import com.devflow.repository.ActivityRepository;
import com.devflow.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
public class AdminApprovalController {

    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;

    public AdminApprovalController(
            UserRepository userRepository,
            ActivityRepository activityRepository) {

        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
    }

    // VIEW PENDING REGISTRATION REQUESTS
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<User>> getPendingUsers() {

        List<User> users =
                userRepository.findByApprovalStatusOrderByCreatedAtDesc(
                        ApprovalStatus.PENDING
                );

        return ResponseEntity.ok(users);
    }

    // APPROVE USER
    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> approveUser(
            @PathVariable Long id,
            Authentication authentication) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (user.getApprovalStatus() != ApprovalStatus.PENDING) {
            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "This request is no longer pending")
            );
        }

        User admin = userRepository.findByEmail(
                authentication.getName()
        ).orElseThrow(() ->
                new RuntimeException("Admin account not found"));

        user.setApprovalStatus(ApprovalStatus.APPROVED);
        userRepository.save(user);

        Activity activity = new Activity();
        activity.setEntityType("USER");
        activity.setEntityId(user.getId());
        activity.setAction("USER_APPROVED");
        activity.setDescription(
                admin.getName() + " approved " +
                user.getName() + "'s " +
                user.getRole() + " registration."
        );
        activity.setPerformedBy(admin);

        activityRepository.save(activity);

        return ResponseEntity.ok(
                Map.of("message",
                        "User approved successfully")
        );
    }

    // REJECT USER
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> rejectUser(
            @PathVariable Long id,
            Authentication authentication) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (user.getApprovalStatus() != ApprovalStatus.PENDING) {
            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "This request is no longer pending")
            );
        }

        User admin = userRepository.findByEmail(
                authentication.getName()
        ).orElseThrow(() ->
                new RuntimeException("Admin account not found"));

        user.setApprovalStatus(ApprovalStatus.REJECTED);
        userRepository.save(user);

        Activity activity = new Activity();
        activity.setEntityType("USER");
        activity.setEntityId(user.getId());
        activity.setAction("USER_REJECTED");
        activity.setDescription(
                admin.getName() + " rejected " +
                user.getName() + "'s " +
                user.getRole() + " registration."
        );
        activity.setPerformedBy(admin);

        activityRepository.save(activity);

        return ResponseEntity.ok(
                Map.of("message",
                        "User rejected successfully")
        );
    }
}
