package com.campus.cms.controller;

import com.campus.cms.model.Complaint;
import com.campus.cms.model.User;
import com.campus.cms.service.ComplaintService;

import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api")
public class ComplaintController {

    private final ComplaintService service;

    public ComplaintController(ComplaintService service) {
        this.service = service;
    }

    private String imageToBase64(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) return null;

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("Image must be below 5MB");
        }

        String type = file.getContentType();

        if (type == null || !Set.of(
                "image/jpeg", "image/png", "image/webp"
        ).contains(type)) {
            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed");
        }

        return "data:" + type + ";base64,"
                + Base64.getEncoder().encodeToString(file.getBytes());
    }

    @PostMapping(value = "/student/complaints",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Complaint createComplaint(
            @AuthenticationPrincipal User student,
            @RequestParam String category,
            @RequestParam String description,
            @RequestParam(required = false) MultipartFile photo
    ) throws IOException {

        if (student == null) {
            throw new IllegalArgumentException("Student authentication required");
        }

        if (!Set.of("Electrical", "Carpenter", "Plumber", "Others")
                .contains(category)) {
            throw new IllegalArgumentException("Invalid complaint category");
        }

        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException("Description is required");
        }

        return service.createComplaint(
                student, category, description.trim(), imageToBase64(photo));
    }

    @GetMapping("/student/complaints")
    public List<Complaint> getStudentComplaints(
            @AuthenticationPrincipal User student) {

        return service.getStudentComplaints(student.getId());
    }

    @PostMapping(value = "/student/complaints/{id}",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Complaint updateStudentComplaint(
            @PathVariable("id") String id,
            @AuthenticationPrincipal User student,
            @RequestParam String category,
            @RequestParam String description,
            @RequestParam(required = false) MultipartFile photo
    ) throws IOException {

        if (student == null) {
            throw new IllegalArgumentException("Student authentication required");
        }

        if (!Set.of("Electrical", "Carpenter", "Plumber", "Others")
                .contains(category)) {
            throw new IllegalArgumentException("Invalid complaint category");
        }

        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException("Description is required");
        }

        return service.updateStudentComplaint(
                id, student.getId(), category, description.trim(), imageToBase64(photo));
    }

    @DeleteMapping("/student/complaints/{id}")
    public void deleteStudentComplaint(
            @PathVariable("id") String id,
            @AuthenticationPrincipal User student) {

        if (student == null) {
            throw new IllegalArgumentException("Student authentication required");
        }

        service.deleteStudentComplaint(id, student.getId());
    }

    @GetMapping("/admin/complaints")
    public List<Complaint> getAllComplaints() {
        return service.getAllComplaints();
    }

    @PatchMapping(value = "/admin/complaints/{id}/status",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Complaint updateStatus(
            @PathVariable("id") String id,
            @RequestParam String status,
            @RequestParam(required = false) String adminDescription,
            @RequestParam(required = false) MultipartFile proofPhoto
    ) throws IOException {

        if (!Set.of("NOT_STARTED", "IN_PROGRESS", "COMPLETED")
                .contains(status)) {
            throw new IllegalArgumentException("Invalid complaint status");
        }

        if ("COMPLETED".equals(status)
                && (adminDescription == null || adminDescription.isBlank())
                && (proofPhoto == null || proofPhoto.isEmpty())) {
            throw new IllegalArgumentException(
                    "Completion description or proof photo is required");
        }

        String image = imageToBase64(proofPhoto);

        return service.updateStatus(
                id, status, adminDescription, image);
    }

    @PostMapping("/admin/complaints/{id}/assign")
    public Complaint assignWorker(
            @PathVariable("id") String id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String workerId = body != null ? body.get("workerId") : null;
        return service.assignWorker(id, workerId);
    }
        @GetMapping("/worker/complaints")
    public List<Complaint> getWorkerComplaints(
            @AuthenticationPrincipal User worker) {
        if (worker == null) {
            throw new IllegalArgumentException("Worker authentication required");
        }
        return service.getWorkerComplaints(worker.getId());
    }

    @PatchMapping(value = "/worker/complaints/{id}/status",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Complaint updateWorkerStatus(
            @PathVariable("id") String id,
            @AuthenticationPrincipal User worker,
            @RequestParam String status,
            @RequestParam(required = false) String adminDescription,
            @RequestParam(required = false) MultipartFile proofPhoto
    ) throws IOException {
        if (worker == null) {
            throw new IllegalArgumentException("Worker authentication required");
        }
        if (!Set.of("NOT_STARTED", "IN_PROGRESS", "COMPLETED").contains(status)) {
            throw new IllegalArgumentException("Invalid complaint status");
        }
        if ("COMPLETED".equals(status)
                && (adminDescription == null || adminDescription.isBlank())
                && (proofPhoto == null || proofPhoto.isEmpty())) {
            throw new IllegalArgumentException("Completion description or proof photo is required");
        }

        String image = imageToBase64(proofPhoto);
        return service.updateWorkerComplaintStatus(id, worker.getId(), status, adminDescription, image);
    }
}
