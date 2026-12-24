package com.devflow.repository;

import com.devflow.entity.User;
import com.devflow.entity.ApprovalStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByApprovalStatusOrderByCreatedAtDesc(
            ApprovalStatus approvalStatus
    );
}