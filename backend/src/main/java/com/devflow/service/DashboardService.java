package com.devflow.service;

import com.devflow.dto.DashboardStats;
import com.devflow.entity.*;
import com.devflow.repository.*;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final BugRepository bugRepository;

    public DashboardService(
            ProjectRepository projectRepository,
            TaskRepository taskRepository,
            BugRepository bugRepository) {

        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.bugRepository = bugRepository;
    }

    public DashboardStats getDashboardStats() {

        DashboardStats stats = new DashboardStats();

        List<Project> projects = projectRepository.findAll();
        List<Task> tasks = taskRepository.findAll();
        List<Bug> bugs = bugRepository.findAll();

        // Project statistics
        stats.setTotalProjects(projects.size());

        stats.setActiveProjects(
                projects.stream()
                        .filter(p -> p.getStatus() == ProjectStatus.ACTIVE)
                        .count()
        );

        // Task statistics
        stats.setTotalTasks(tasks.size());

        stats.setPendingTasks(
                tasks.stream()
                        .filter(t -> t.getStatus() == TaskStatus.TODO)
                        .count()
        );

        stats.setInProgressTasks(
                tasks.stream()
                        .filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS)
                        .count()
        );

        stats.setReviewTasks(
                tasks.stream()
                        .filter(t -> t.getStatus() == TaskStatus.REVIEW)
                        .count()
        );

        stats.setCompletedTasks(
                tasks.stream()
                        .filter(t -> t.getStatus() == TaskStatus.COMPLETED)
                        .count()
        );

        stats.setOverdueTasks(
                tasks.stream()
                        .filter(t -> t.getDueDate() != null
                                && t.getDueDate().isBefore(LocalDate.now())
                                && t.getStatus() != TaskStatus.COMPLETED)
                        .count()
        );

        // Bug statistics
        stats.setTotalBugs(bugs.size());

        stats.setOpenBugs(
                bugs.stream()
                        .filter(b -> b.getStatus() == BugStatus.OPEN)
                        .count()
        );

        stats.setInProgressBugs(
                bugs.stream()
                        .filter(b -> b.getStatus() == BugStatus.IN_PROGRESS)
                        .count()
        );

        stats.setFixedBugs(
                bugs.stream()
                        .filter(b -> b.getStatus() == BugStatus.FIXED)
                        .count()
        );

        stats.setVerifiedBugs(
                bugs.stream()
                        .filter(b -> b.getStatus() == BugStatus.VERIFIED)
                        .count()
        );

        stats.setReopenedBugs(
                bugs.stream()
                        .filter(b -> b.getStatus() == BugStatus.REOPENED)
                        .count()
        );

        return stats;
    }
}