
package com.devflow.service;

import com.devflow.entity.Activity;
import com.devflow.entity.User;
import com.devflow.repository.ActivityRepository;
import com.devflow.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final UserRepository userRepository;

    public ActivityService(
            ActivityRepository activityRepository,
            UserRepository userRepository) {

        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Activity recordActivity(
            String entityType,
            Long entityId,
            String action,
            String description,
            String performedByEmail) {

        User performedBy = userRepository.findByEmail(performedByEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Activity activity = new Activity();
        activity.setEntityType(entityType);
        activity.setEntityId(entityId);
        activity.setAction(action);
        activity.setDescription(description);
        activity.setPerformedBy(performedBy);

        return activityRepository.save(activity);
    }

    // Get only activities performed by the logged-in user
    public List<Activity> getMyActivities(String email) {

        return activityRepository
                .findByPerformedBy_EmailOrderByCreatedAtDesc(email);
    }

    // Get activities related to a particular task or bug
    public List<Activity> getEntityActivities(
            String entityType,
            Long entityId) {

        return activityRepository
                .findByEntityTypeAndEntityIdOrderByCreatedAtDesc(
                        entityType.toUpperCase(),
                        entityId
                );
    }

    // Retained for internal use if needed
    public List<Activity> getAllActivities() {
        return activityRepository.findAllByOrderByCreatedAtDesc();
    }
}
