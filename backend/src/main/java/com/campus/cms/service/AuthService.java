package com.campus.cms.service;

import com.campus.cms.dto.*;
import com.campus.cms.exception.ApiException;
import com.campus.cms.model.*;
import com.campus.cms.repository.UserRepository;
import com.campus.cms.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
    }

    /** Public registration: ALWAYS creates a STUDENT. */
    public AuthResponse registerStudent(RegisterRequest r) {
        String email = r.email().trim().toLowerCase();
        String roll = r.rollNumber().trim().toUpperCase();
        if (users.existsByEmail(email)) throw new ApiException(HttpStatus.CONFLICT, "Email is already registered");
        if (users.existsByRollNumber(roll)) throw new ApiException(HttpStatus.CONFLICT, "Roll number is already registered");

        User u = new User();
        u.setName(r.name().trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(r.password()));
        u.setRollNumber(roll);
        u.setRole(Role.STUDENT);
        u.setCreatedAt(Instant.now());
        u = users.save(u);
        return new AuthResponse(jwt.generate(u), UserResponse.from(u));
    }

    /** Admin creation: only reachable by an authenticated ADMIN (see AdminUserController). */
    public UserResponse createAdmin(CreateAdminRequest r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmail(email)) throw new ApiException(HttpStatus.CONFLICT, "Email is already registered");
        return UserResponse.from(saveAdmin(r.name(), email, r.password()));
    }

    public User saveAdmin(String name, String email, String rawPassword) {
        User u = new User();
        u.setName(name.trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(rawPassword));
        u.setRole(Role.ADMIN); // rollNumber intentionally left null
        u.setCreatedAt(Instant.now());
        return users.save(u);
    }

    public AuthResponse login(LoginRequest r) {
        User u = users.findByEmail(r.email().trim().toLowerCase()).orElse(null);
        // same generic message for unknown email / wrong password / wrong portal
        if (u == null || !encoder.matches(r.password(), u.getPassword()) || u.getRole() != r.portal()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password for this login type");
        }
        return new AuthResponse(jwt.generate(u), UserResponse.from(u));
    }

    public void resetPassword(String email, String portal, String currentPassword, String newPassword) {
        if (email == null || email.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email is required");
        }
        if (currentPassword == null || currentPassword.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is required");
        }
        if (newPassword == null || newPassword.length() < 8) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New password must be at least 8 characters");
        }

        User u = users.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No account found with this email"));

        if (portal != null && !portal.isBlank()) {
            Role expectedRole;
            try {
                expectedRole = Role.valueOf(portal.trim().toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid portal type");
            }
            if (u.getRole() != expectedRole) {
                throw new ApiException(HttpStatus.FORBIDDEN, "This email does not belong to the " + portal + " portal");
            }
        }

        if (!encoder.matches(currentPassword, u.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Current password is incorrect");
        }

        u.setPassword(encoder.encode(newPassword));
        users.save(u);
    }
}
