package com.devflow.dto;

public class DashboardStats {

    private long totalProjects;
    private long activeProjects;

    private long totalTasks;
    private long pendingTasks;
    private long inProgressTasks;
    private long reviewTasks;
    private long completedTasks;
    private long overdueTasks;

    private long totalBugs;
    private long openBugs;
    private long inProgressBugs;
    private long fixedBugs;
    private long verifiedBugs;
    private long reopenedBugs;

    public DashboardStats() {
    }

    public long getTotalProjects() { return totalProjects; }
    public void setTotalProjects(long value) { totalProjects = value; }

    public long getActiveProjects() { return activeProjects; }
    public void setActiveProjects(long value) { activeProjects = value; }

    public long getTotalTasks() { return totalTasks; }
    public void setTotalTasks(long value) { totalTasks = value; }

    public long getPendingTasks() { return pendingTasks; }
    public void setPendingTasks(long value) { pendingTasks = value; }

    public long getInProgressTasks() { return inProgressTasks; }
    public void setInProgressTasks(long value) { inProgressTasks = value; }

    public long getReviewTasks() { return reviewTasks; }
    public void setReviewTasks(long value) { reviewTasks = value; }

    public long getCompletedTasks() { return completedTasks; }
    public void setCompletedTasks(long value) { completedTasks = value; }

    public long getOverdueTasks() { return overdueTasks; }
    public void setOverdueTasks(long value) { overdueTasks = value; }

    public long getTotalBugs() { return totalBugs; }
    public void setTotalBugs(long value) { totalBugs = value; }

    public long getOpenBugs() { return openBugs; }
    public void setOpenBugs(long value) { openBugs = value; }

    public long getInProgressBugs() { return inProgressBugs; }
    public void setInProgressBugs(long value) { inProgressBugs = value; }

    public long getFixedBugs() { return fixedBugs; }
    public void setFixedBugs(long value) { fixedBugs = value; }

    public long getVerifiedBugs() { return verifiedBugs; }
    public void setVerifiedBugs(long value) { verifiedBugs = value; }

    public long getReopenedBugs() { return reopenedBugs; }
    public void setReopenedBugs(long value) { reopenedBugs = value; }
}