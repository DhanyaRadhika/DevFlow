
package com.devflow.controller;

import com.devflow.entity.Activity;
import com.devflow.service.ActivityService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "https://devflow-three-cyan.vercel.app"
})
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    // Every authenticated user sees only their own activities
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<Activity> getMyActivities(
            Authentication authentication) {

        return activityService.getMyActivities(
                authentication.getName()
        );
    }

    // View activity history for a specific task or bug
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
