
package com.devflow.repository;

import com.devflow.entity.Activity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActivityRepository extends JpaRepository<Activity, Long> {

    List<Activity> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(
            String entityType,
            Long entityId
    );

    List<Activity> findAllByOrderByCreatedAtDesc();

    // Activities performed by a specific user
    List<Activity> findByPerformedBy_EmailOrderByCreatedAtDesc(
            String email
    );
}
