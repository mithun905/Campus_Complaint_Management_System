package com.campus.cms.controller;

import com.campus.cms.dto.*;
import com.campus.cms.model.Role;
import com.campus.cms.model.User;
import com.campus.cms.repository.UserRepository;
import com.campus.cms.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {
    private final AuthService auth;
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public AdminUserController(AuthService auth, UserRepository users, PasswordEncoder encoder) {
        this.auth = auth;
        this.users = users;
        this.encoder = encoder;
    }

    @GetMapping
    public List<Map<String,Object>> listAdmins() {
        return users.findByRole(Role.ADMIN).stream().map(admin -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", admin.getId());
            item.put("name", admin.getName());
            item.put("email", admin.getEmail());
            item.put("createdBy", admin.getCreatedBy());
            return item;
        }).collect(Collectors.toList());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createAdmin(@Valid @RequestBody CreateAdminRequest r, @AuthenticationPrincipal User creator) {
        UserResponse created = auth.createAdmin(r);
        if (creator != null) {
            users.findByEmail(r.email().trim().toLowerCase()).ifPresent(newAdmin -> {
                newAdmin.setCreatedBy(creator.getId());
                users.save(newAdmin);
            });
        }
        return created;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAdmin(@PathVariable String id, @AuthenticationPrincipal User current) {
        if (current == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Admin not found");
        }

        User target = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));

        if (!Role.ADMIN.equals(target.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Target user is not an admin");
        }

        if (!isAncestor(current.getId(), target)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only remove admins in your hierarchy");
        }

        String promotedParentId = target.getCreatedBy();
        List<User> children = users.findByRole(Role.ADMIN).stream()
                .filter(u -> target.getId().equals(u.getCreatedBy()))
                .collect(Collectors.toList());

        for (User child : children) {
            child.setCreatedBy(promotedParentId);
        }
        if (!children.isEmpty()) {
            users.saveAll(children);
        }

        users.delete(target);
    }

    private boolean isAncestor(String ancestorId, User target) {
        if (ancestorId == null || target == null) {
            return false;
        }
        Set<String> visited = new HashSet<>();
        String parentId = target.getCreatedBy();
        while (parentId != null && visited.add(parentId)) {
            if (parentId.equals(ancestorId)) {
                return true;
            }
            User parent = users.findById(parentId).orElse(null);
            if (parent == null) {
                break;
            }
            parentId = parent.getCreatedBy();
        }
        return false;
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(@RequestBody Map<String, String> body, @AuthenticationPrincipal User principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Admin not found");
        }

        String currentPassword = body.get("currentPassword");
        String newPassword = body.get("newPassword");

        if (currentPassword == null || newPassword == null || newPassword.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be at least 8 characters");
        }

        User current = users.findById(principal.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Admin not found"));

        if (!encoder.matches(currentPassword, current.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        current.setPassword(encoder.encode(newPassword));
        users.save(current);
        return Map.of("message", "Password updated successfully");
    }
}
