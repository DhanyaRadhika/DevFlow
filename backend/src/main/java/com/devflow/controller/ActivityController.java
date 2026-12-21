
package com.devflow.controller;

import com.devflow.entity.Activity;
import com.devflow.service.ActivityService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = "http://localhost:5173")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    // Admin and Team Lead can view all activities.
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD')")
    public List<Activity> getAllActivities() {
        return activityService.getAllActivities();
    }

    // View activity history for a specific task or bug.
    @GetMapping("/{entityType}/{entityId}")
    @PreAuthorize("isAuthenticated()")
    public List<Activity> getEntityActivities(
            @PathVariable String entityType,
            @PathVariable Long entityId) {

        return activityService.getEntityActivities(
                entityType,
                entityId
        );
    }
}
