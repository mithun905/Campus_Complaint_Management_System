package com.campus.cms.controller;

import com.campus.cms.model.Role;
import com.campus.cms.model.User;
import com.campus.cms.repository.UserRepository;
import com.campus.cms.service.ComplaintService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/workers")
public class AdminWorkerController {

    private static final Set<String> VALID_SPECIALTIES = Set.of("Electrical", "Carpenter", "Plumber", "Others");

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final ComplaintService complaintService;

    public AdminWorkerController(UserRepository users, PasswordEncoder encoder, ComplaintService complaintService) {
        this.users = users;
        this.encoder = encoder;
        this.complaintService = complaintService;
    }

    @GetMapping
    public List<Map<String,Object>> listWorkers() {
        return users.findByRole(Role.WORKER).stream().map(this::toWorkerMap).collect(Collectors.toList());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createWorker(@RequestBody Map<String, String> body) {
        String name = body.get("name") != null ? body.get("name").trim() : "";
        String phoneNumber = body.get("phoneNumber") != null ? body.get("phoneNumber").trim() : "";
        String email = body.get("email") != null ? body.get("email").trim().toLowerCase() : "";
        String password = body.get("password") != null ? body.get("password") : "";
        String specialty = body.get("specialty") != null ? body.get("specialty").trim() : "";

        if (name.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Worker name is required");
        }
        if (phoneNumber.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phone number is required");
        }
        if (email.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }
        if (password.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Temporary password must be at least 8 characters");
        }
        if (!VALID_SPECIALTIES.contains(specialty)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select Electrical, Carpenter, Plumber, or Others");
        }
        if (users.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User worker = new User();
        worker.setName(name);
        worker.setPhoneNumber(phoneNumber);
        worker.setEmail(email);
        worker.setPassword(encoder.encode(password));
        worker.setRole(Role.WORKER);
        worker.setSpecialty(specialty);

        User saved = users.save(worker);

        // Automatically assign any previously unassigned open complaints in this specialty
        complaintService.autoAssignUnassignedForCategory(specialty);

        return toWorkerMap(saved);
    }

        @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteWorker(@PathVariable("id") String id) {
        User target = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));

        if (!Role.WORKER.equals(target.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Target user is not a worker");
        }

        String specialty = target.getSpecialty();
        complaintService.unassignWorkerFromAll(id);
        users.delete(target);

        // Re-balance unassigned open tickets in this specialty to remaining workers
        if (specialty != null && !specialty.isBlank()) {
            complaintService.autoAssignUnassignedForCategory(specialty);
        }
    }


    private Map<String, Object> toWorkerMap(User w) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", w.getId());
        map.put("name", w.getName());
        map.put("phoneNumber", w.getPhoneNumber());
        map.put("email", w.getEmail());
        map.put("specialty", w.getSpecialty());
        return map;
    }
}
