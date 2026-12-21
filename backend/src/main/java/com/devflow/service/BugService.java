
package com.devflow.service;

import com.devflow.entity.*;
import com.devflow.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class BugService {

    private final BugRepository bugRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ActivityService activityService;
    private final NotificationService notificationService;

    public BugService(
            BugRepository bugRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            ActivityService activityService,
            NotificationService notificationService) {

        this.bugRepository = bugRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.activityService = activityService;
        this.notificationService = notificationService;
    }

    // Report a bug
    @Transactional
    public Bug createBug(Bug bug, String performedByEmail) {

        if (bug.getProject() == null ||
                bug.getProject().getId() == null) {
            throw new RuntimeException("A project must be selected");
        }

        Project project = projectRepository.findById(
                bug.getProject().getId())
                .orElseThrow(() -> new RuntimeException("Project not found"));

        User reporter = userRepository.findByEmail(performedByEmail)
                .orElseThrow(() -> new RuntimeException("Reporter not found"));

        bug.setProject(project);

        // Reporter is always the authenticated user.
        bug.setReporter(reporter);

        if (bug.getAssignedDeveloper() != null &&
                bug.getAssignedDeveloper().getId() != null) {

            User developer = userRepository.findById(
                    bug.getAssignedDeveloper().getId())
                    .orElseThrow(() ->
                            new RuntimeException("Developer not found"));

            bug.setAssignedDeveloper(developer);

        } else {
            bug.setAssignedDeveloper(null);
        }

        Bug savedBug = bugRepository.save(bug);

        activityService.recordActivity(
                "BUG",
                savedBug.getId(),
                "CREATED",
                "Bug '" + savedBug.getTitle() + "' was reported",
                performedByEmail
        );

        if (savedBug.getAssignedDeveloper() != null &&
                !savedBug.getAssignedDeveloper().getId()
                        .equals(reporter.getId())) {

            notificationService.sendNotification(
                    savedBug.getAssignedDeveloper().getId(),
                    "New Bug Assigned",
                    "You have been assigned bug: " + savedBug.getTitle(),
                    "BUG",
                    savedBug.getId(),
                    "BUG"
            );
        }

        return savedBug;
    }

    // Get all bugs
    public List<Bug> getAllBugs() {
        return bugRepository.findAll();
    }

    // Get bug by ID
    public Bug getBugById(Long id) {
        return bugRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bug not found"));
    }

    // Update bug
    @Transactional
    public Bug updateBug(
            Long id, Bug updatedBug, String performedByEmail) {

        Bug existingBug = getBugById(id);

        BugStatus previousStatus = existingBug.getStatus();

        Long previousAssigneeId =
                existingBug.getAssignedDeveloper() != null
                        ? existingBug.getAssignedDeveloper().getId()
                        : null;

        existingBug.setTitle(updatedBug.getTitle());
        existingBug.setDescription(updatedBug.getDescription());
        existingBug.setSeverity(updatedBug.getSeverity());

        if (updatedBug.getProject() != null &&
                updatedBug.getProject().getId() != null) {

            Project project = projectRepository.findById(
                    updatedBug.getProject().getId())
                    .orElseThrow(() ->
                            new RuntimeException("Project not found"));

            existingBug.setProject(project);
        }

        if (updatedBug.getAssignedDeveloper() != null &&
                updatedBug.getAssignedDeveloper().getId() != null) {

            User developer = userRepository.findById(
                    updatedBug.getAssignedDeveloper().getId())
                    .orElseThrow(() ->
                            new RuntimeException("Developer not found"));

            existingBug.setAssignedDeveloper(developer);

        } else {
            existingBug.setAssignedDeveloper(null);
        }

        // Do not allow the request to change the original reporter.
        Bug savedBug = bugRepository.save(existingBug);

        activityService.recordActivity(
                "BUG",
                savedBug.getId(),
                "UPDATED",
                "Bug '" + savedBug.getTitle() + "' was updated",
                performedByEmail
        );

        Long newAssigneeId =
                savedBug.getAssignedDeveloper() != null
                        ? savedBug.getAssignedDeveloper().getId()
                        : null;

        if (newAssigneeId != null &&
                !newAssigneeId.equals(previousAssigneeId)) {

            activityService.recordActivity(
                    "BUG",
                    savedBug.getId(),
                    "ASSIGNED",
                    "Bug assigned to " +
                            savedBug.getAssignedDeveloper().getName(),
                    performedByEmail
            );

            if (!savedBug.getAssignedDeveloper().getEmail()
                    .equalsIgnoreCase(performedByEmail)) {

                notificationService.sendNotification(
                        newAssigneeId,
                        "New Bug Assigned",
                        "You have been assigned bug: " + savedBug.getTitle(),
                        "BUG",
                        savedBug.getId(),
                        "BUG"
                );
            }
        }

        if (previousStatus != savedBug.getStatus()) {
            recordStatusChange(
                    savedBug, previousStatus, performedByEmail);

            notifyBugStatusChange(savedBug, performedByEmail);
        }

        return savedBug;
    }

    // Update bug status
    @Transactional
    public Bug updateBugStatus(
            Long id, String status, String performedByEmail) {

        Bug bug = getBugById(id);

        BugStatus previousStatus = bug.getStatus();

        try {
            bug.setStatus(BugStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid bug status: " + status);
        }

        Bug savedBug = bugRepository.save(bug);

        if (previousStatus != savedBug.getStatus()) {
            recordStatusChange(
                    savedBug, previousStatus, performedByEmail);

            notifyBugStatusChange(savedBug, performedByEmail);
        }

        return savedBug;
    }

    // Delete bug
    @Transactional
    public void deleteBug(Long id, String performedByEmail) {

        Bug bug = getBugById(id);

        activityService.recordActivity(
                "BUG",
                bug.getId(),
                "DELETED",
                "Bug '" + bug.getTitle() + "' was deleted",
                performedByEmail
        );

        bugRepository.delete(bug);
    }

    private void recordStatusChange(
            Bug bug,
            BugStatus previousStatus,
            String performedByEmail) {

        activityService.recordActivity(
                "BUG",
                bug.getId(),
                "STATUS_CHANGED",
                "Bug '" + bug.getTitle() +
                        "' status changed from " + previousStatus +
                        " to " + bug.getStatus(),
                performedByEmail
        );
    }

    private void notifyBugStatusChange(
            Bug bug, String performedByEmail) {

        Set<Long> notifiedUserIds = new HashSet<>();

        // Notify reporter.
        if (bug.getReporter() != null &&
                !bug.getReporter().getEmail()
                        .equalsIgnoreCase(performedByEmail)) {

            Long reporterId = bug.getReporter().getId();

            notificationService.sendNotification(
                    reporterId,
                    "Bug Status Updated",
                    "Bug '" + bug.getTitle() +
                            "' is now " + bug.getStatus(),
                    "BUG",
                    bug.getId(),
                    "BUG"
            );

            notifiedUserIds.add(reporterId);
        }

        // Notify assigned developer.
        if (bug.getAssignedDeveloper() != null &&
                !bug.getAssignedDeveloper().getEmail()
                        .equalsIgnoreCase(performedByEmail)) {

            Long developerId = bug.getAssignedDeveloper().getId();

            if (!notifiedUserIds.contains(developerId)) {

                notificationService.sendNotification(
                        developerId,
                        "Bug Status Updated",
                        "Bug '" + bug.getTitle() +
                                "' is now " + bug.getStatus(),
                        "BUG",
                        bug.getId(),
                        "BUG"
                );

                notifiedUserIds.add(developerId);
            }
        }
    }
}
