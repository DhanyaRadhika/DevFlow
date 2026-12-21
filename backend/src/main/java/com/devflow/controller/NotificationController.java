
package com.devflow.controller;

import com.devflow.entity.Notification;
import com.devflow.entity.User;
import com.devflow.repository.UserRepository;
import com.devflow.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository) {

        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    private Long getCurrentUserId(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getId();
    }

    // Get logged-in user's notifications.
    @GetMapping
    public List<Notification> getNotifications(
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return notificationService.getUserNotifications(userId);
    }

    // Get unread notification count.
    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount(
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return Map.of(
                "unreadCount",
                notificationService.getUnreadCount(userId)
        );
    }

    // Mark one notification as read.
    @PatchMapping("/{id}/read")
    public ResponseEntity<String> markAsRead(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        notificationService.markAsRead(id, userId);

        return ResponseEntity.ok("Notification marked as read");
    }

    // Mark all notifications as read.
    @PatchMapping("/read-all")
    public ResponseEntity<String> markAllAsRead(
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        notificationService.markAllAsRead(userId);

        return ResponseEntity.ok(
                "All notifications marked as read"
        );
    }
}
