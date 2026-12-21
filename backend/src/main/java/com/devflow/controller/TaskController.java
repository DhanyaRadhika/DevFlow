
package com.devflow.controller;

import com.devflow.entity.Task;
import com.devflow.service.TaskService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD')")
    public Task createTask(
            @RequestBody Task task,
            Authentication authentication) {

        return taskService.createTask(
                task,
                authentication.getName()
        );
    }

    @GetMapping
    public List<Task> getTasks(Authentication authentication) {

        return taskService.getTasksVisibleTo(
                authentication.getName(),
                authentication.getAuthorities()
        );
    }

    @GetMapping("/{id}")
    public Task getTaskById(
            @PathVariable Long id,
            Authentication authentication) {

        return taskService.getTaskVisibleTo(
                id,
                authentication.getName(),
                authentication.getAuthorities()
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD')")
    public Task updateTask(
            @PathVariable Long id,
            @RequestBody Task task,
            Authentication authentication) {

        return taskService.updateTask(
                id,
                task,
                authentication.getName()
        );
    }

    @PatchMapping("/{id}/status")
    public Task updateTaskStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication authentication) {

        return taskService.updateTaskStatusForUser(
                id,
                status,
                authentication.getName(),
                authentication.getAuthorities()
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD')")
    public String deleteTask(
            @PathVariable Long id,
            Authentication authentication) {

        taskService.deleteTask(
                id,
                authentication.getName()
        );

        return "Task deleted successfully!";
    }
}
