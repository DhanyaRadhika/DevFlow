
package com.devflow.service;

import com.devflow.entity.*;
import com.devflow.repository.TaskRepository;
import com.devflow.repository.ProjectRepository;
import com.devflow.repository.UserRepository;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.HashSet;
import java.util.Set;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ActivityService activityService;
    private final NotificationService notificationService;

    public TaskService(
            TaskRepository taskRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            ActivityService activityService,
            NotificationService notificationService) {

        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.activityService = activityService;
        this.notificationService = notificationService;
    }

    @Transactional
    public Task createTask(Task task, String performedByEmail) {

        if (task.getProject() == null ||
                task.getProject().getId() == null) {
            throw new RuntimeException("A project must be selected");
        }

        Project project = projectRepository.findById(
                task.getProject().getId())
                .orElseThrow(() -> new RuntimeException("Project not found"));

        task.setProject(project);

        if (task.getAssignedUser() != null &&
                task.getAssignedUser().getId() != null) {

            User user = userRepository.findById(
                    task.getAssignedUser().getId())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            task.setAssignedUser(user);

        } else {
            task.setAssignedUser(null);
        }

        Task savedTask = taskRepository.save(task);

        activityService.recordActivity(
                "TASK",
                savedTask.getId(),
                "CREATED",
                "Task '" + savedTask.getTitle() + "' was created",
                performedByEmail
        );

        if (savedTask.getAssignedUser() != null &&
                !savedTask.getAssignedUser().getEmail()
                        .equalsIgnoreCase(performedByEmail)) {

            notificationService.sendNotification(
                    savedTask.getAssignedUser().getId(),
                    "New Task Assigned",
                    "You have been assigned task: " + savedTask.getTitle(),
                    "TASK",
                    savedTask.getId(),
                    "TASK"
            );
        }

        return savedTask;
    }

    public List<Task> getTasksVisibleTo(
            String email,
            Collection<? extends GrantedAuthority> authorities) {

        if (hasRole(authorities, "ADMIN") ||
                hasRole(authorities, "TEAM_LEAD")) {
            return taskRepository.findAll();
        }

        return taskRepository.findByAssignedUser_EmailIgnoreCase(email);
    }

    public Task getTaskVisibleTo(
            Long id,
            String email,
            Collection<? extends GrantedAuthority> authorities) {

        if (hasRole(authorities, "ADMIN") ||
                hasRole(authorities, "TEAM_LEAD")) {
            return getTaskById(id);
        }

        return taskRepository.findByIdAndAssignedUser_EmailIgnoreCase(
                id, email)
                .orElseThrow(() -> new RuntimeException("Task not found"));
    }

    public Task getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
    }

    @Transactional
    public Task updateTask(
            Long id, Task updatedTask, String performedByEmail) {

        Task existingTask = getTaskById(id);

        Long previousAssigneeId = existingTask.getAssignedUser() != null
                ? existingTask.getAssignedUser().getId() : null;

        TaskStatus previousStatus = existingTask.getStatus();

        existingTask.setTitle(updatedTask.getTitle());
        existingTask.setDescription(updatedTask.getDescription());
        existingTask.setPriority(updatedTask.getPriority());
        existingTask.setStatus(updatedTask.getStatus());
        existingTask.setDueDate(updatedTask.getDueDate());

        if (updatedTask.getProject() != null &&
                updatedTask.getProject().getId() != null) {

            Project project = projectRepository.findById(
                    updatedTask.getProject().getId())
                    .orElseThrow(() -> new RuntimeException("Project not found"));

            existingTask.setProject(project);
        }

        if (updatedTask.getAssignedUser() != null &&
                updatedTask.getAssignedUser().getId() != null) {

            User user = userRepository.findById(
                    updatedTask.getAssignedUser().getId())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            existingTask.setAssignedUser(user);

        } else {
            existingTask.setAssignedUser(null);
        }

        Task savedTask = taskRepository.save(existingTask);

        activityService.recordActivity(
                "TASK",
                savedTask.getId(),
                "UPDATED",
                "Task '" + savedTask.getTitle() + "' was updated",
                performedByEmail
        );

        Long newAssigneeId = savedTask.getAssignedUser() != null
                ? savedTask.getAssignedUser().getId() : null;

        if (newAssigneeId != null &&
                !newAssigneeId.equals(previousAssigneeId) &&
                !savedTask.getAssignedUser().getEmail()
                        .equalsIgnoreCase(performedByEmail)) {

            activityService.recordActivity(
                    "TASK",
                    savedTask.getId(),
                    "ASSIGNED",
                    "Task assigned to " +
                            savedTask.getAssignedUser().getName(),
                    performedByEmail
            );

            notificationService.sendNotification(
                    newAssigneeId,
                    "New Task Assigned",
                    "You have been assigned task: " + savedTask.getTitle(),
                    "TASK",
                    savedTask.getId(),
                    "TASK"
            );
        }

        if (previousStatus != savedTask.getStatus()) {
            recordStatusChange(savedTask, previousStatus, performedByEmail);
            notifyStatusChange(savedTask, performedByEmail);
        }

        return savedTask;
    }

    @Transactional
    public Task updateTaskStatusForUser(
            Long id,
            String status,
            String email,
            Collection<? extends GrantedAuthority> authorities) {

        Task task = getTaskVisibleTo(id, email, authorities);

        TaskStatus previousStatus = task.getStatus();

        try {
            task.setStatus(TaskStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid task status: " + status);
        }

        Task savedTask = taskRepository.save(task);

        if (previousStatus != savedTask.getStatus()) {
            recordStatusChange(savedTask, previousStatus, email);
            notifyStatusChange(savedTask, email);
        }

        return savedTask;
    }

    @Transactional
    public void deleteTask(Long id, String performedByEmail) {

        Task task = getTaskById(id);

        activityService.recordActivity(
                "TASK",
                task.getId(),
                "DELETED",
                "Task '" + task.getTitle() + "' was deleted",
                performedByEmail
        );

        taskRepository.delete(task);
    }

    private void recordStatusChange(
            Task task,
            TaskStatus previousStatus,
            String performedByEmail) {

        activityService.recordActivity(
                "TASK",
                task.getId(),
                "STATUS_CHANGED",
                "Task '" + task.getTitle() +
                        "' status changed from " + previousStatus +
                        " to " + task.getStatus(),
                performedByEmail
        );
    }

    private void notifyStatusChange(
            Task task, String performedByEmail) {

        Set<Long> notifiedUserIds = new HashSet<>();

        // Notify the assigned user, unless they performed the action.
        if (task.getAssignedUser() != null &&
                !task.getAssignedUser().getEmail()
                        .equalsIgnoreCase(performedByEmail)) {

            Long userId = task.getAssignedUser().getId();

            notificationService.sendNotification(
                    userId,
                    "Task Status Updated",
                    "Task '" + task.getTitle() +
                            "' is now " + task.getStatus(),
                    "TASK",
                    task.getId(),
                    "TASK"
            );

            notifiedUserIds.add(userId);
        }

        // Notify Admins and Team Leads.
        for (User user : userRepository.findAll()) {

            boolean isManager =
                    user.getRole() == UserRole.ADMIN ||
                    user.getRole() == UserRole.TEAM_LEAD;

            if (isManager &&
                    !user.getEmail().equalsIgnoreCase(performedByEmail) &&
                    !notifiedUserIds.contains(user.getId())) {

                notificationService.sendNotification(
                        user.getId(),
                        "Task Status Updated",
                        "Task '" + task.getTitle() +
                                "' is now " + task.getStatus(),
                        "TASK",
                        task.getId(),
                        "TASK"
                );
            }
        }
    }

    private boolean hasRole(
            Collection<? extends GrantedAuthority> authorities,
            String role) {

        return authorities.stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_" + role));
    }
}
