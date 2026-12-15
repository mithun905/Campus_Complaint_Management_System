package com.campus.cms.dto;

import com.campus.cms.model.Role;
import com.campus.cms.model.User;

import java.time.Instant;

public record UserResponse(
        String id,
        String name,
        String email,
        String rollNumber,
        Role role,
        Instant createdAt,
        String createdBy,
        String phoneNumber,
        String specialty
) {
    public UserResponse(String id, String name, String email, String rollNumber, Role role, Instant createdAt) {
        this(id, name, email, rollNumber, role, createdAt, null, null, null);
    }

    public UserResponse(String id, String name, String email, String rollNumber, Role role, Instant createdAt, String createdBy) {
        this(id, name, email, rollNumber, role, createdAt, createdBy, null, null);
    }

    public static UserResponse from(User u) {
        return new UserResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRollNumber(),
                u.getRole(),
                null,
                u.getCreatedBy(),
                u.getPhoneNumber(),
                u.getSpecialty()
        );
    }
}
