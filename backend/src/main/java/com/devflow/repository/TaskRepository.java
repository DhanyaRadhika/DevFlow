package com.devflow.repository;

import com.devflow.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByAssignedUser_EmailIgnoreCase(String email);

    Optional<Task> findByIdAndAssignedUser_EmailIgnoreCase(Long id, String email);
}
