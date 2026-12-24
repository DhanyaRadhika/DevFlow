package com.devflow.dto;

import com.devflow.entity.UserRole;
import com.devflow.entity.ApprovalStatus;

public class AuthResponse {

    private Long id;
    private String name;
    private String email;
    private UserRole role;
    private ApprovalStatus approvalStatus;
    private String token;

    public AuthResponse(
            Long id,
            String name,
            String email,
            UserRole role,
            ApprovalStatus approvalStatus,
            String token) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.approvalStatus = approvalStatus;
        this.token = token;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public UserRole getRole() {
        return role;
    }

    public ApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public String getToken() {
        return token;
    }
}