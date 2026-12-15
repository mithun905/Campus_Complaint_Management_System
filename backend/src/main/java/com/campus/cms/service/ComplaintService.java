package com.campus.cms.service;

import com.campus.cms.model.Complaint;
import com.campus.cms.model.Role;
import com.campus.cms.model.User;
import com.campus.cms.repository.ComplaintRepository;
import com.campus.cms.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class ComplaintService {

    private final ComplaintRepository repository;
    private final UserRepository userRepository;

    public ComplaintService(ComplaintRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }
        public List<Complaint> getWorkerComplaints(String workerId) {
        return repository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> workerId != null && workerId.equals(c.getAssignedWorkerId()))
                .collect(Collectors.toList());
    }

    public Complaint updateWorkerComplaintStatus(
            String id,
            String workerId,
            String status,
            String adminDescription,
            String proofPhoto) {

        Complaint complaint = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (workerId == null || !workerId.equals(complaint.getAssignedWorkerId())) {
            throw new IllegalArgumentException("You can only update complaints assigned to you");
        }

        complaint.setStatus(status);

        if (adminDescription != null && !adminDescription.isBlank()) {
            complaint.setAdminDescription(adminDescription.trim());
        }

        if (proofPhoto != null && !proofPhoto.isBlank()) {
            complaint.setProofPhoto(proofPhoto);
        }

        complaint.setUpdatedAt(Instant.now());
        return repository.save(complaint);
    }
    private void applyWorker(Complaint complaint, User worker) {
        if (worker == null) {
            complaint.setAssignedWorkerId(null);
            complaint.setAssignedWorkerName(null);
            complaint.setAssignedWorkerEmail(null);
            complaint.setAssignedTo(null);
        } else {
            complaint.setAssignedWorkerId(worker.getId());
            complaint.setAssignedWorkerName(worker.getName());
            complaint.setAssignedWorkerEmail(worker.getEmail());
            complaint.setAssignedTo(worker.getName());
        }
    }

    private User pickBestWorkerForCategory(String category, List<Complaint> allComplaints) {
        List<User> workers = userRepository.findByRole(Role.WORKER).stream()
                .filter(w -> category != null && category.equalsIgnoreCase(w.getSpecialty()))
                .collect(Collectors.toList());

        if (workers.isEmpty()) {
            return null;
        }

        return workers.stream()
                .min(Comparator
                        .comparingLong((User w) -> countActiveWorks(w.getId(), allComplaints))
                        .thenComparingLong((User w) -> countCompletedWorks(w.getId(), allComplaints))
                        .thenComparing(w -> w.getName() != null ? w.getName().toLowerCase() : ""))
                .orElse(null);
    }

    private long countActiveWorks(String workerId, List<Complaint> allComplaints) {
        return allComplaints.stream()
                .filter(c -> Objects.equals(workerId, c.getAssignedWorkerId()))
                .filter(c -> "NOT_STARTED".equals(c.getStatus()) || "IN_PROGRESS".equals(c.getStatus()))
                .count();
    }

    private long countCompletedWorks(String workerId, List<Complaint> allComplaints) {
        return allComplaints.stream()
                .filter(c -> Objects.equals(workerId, c.getAssignedWorkerId()))
                .filter(c -> "COMPLETED".equals(c.getStatus()))
                .count();
    }

    public Complaint createComplaint(
            User student,
            String category,
            String description,
            String photo) {

        Complaint complaint = new Complaint();

        complaint.setStudentId(student.getId());
        complaint.setStudentName(student.getName());
        complaint.setRollNumber(student.getRollNumber());
        complaint.setCategory(category);
        complaint.setDescription(description);
        complaint.setPhoto(photo);
        complaint.setStatus("NOT_STARTED");

        List<Complaint> allComplaints = repository.findAll();
        User bestWorker = pickBestWorkerForCategory(category, allComplaints);
        applyWorker(complaint, bestWorker);

        complaint.setCreatedAt(Instant.now());
        complaint.setUpdatedAt(Instant.now());

        return repository.save(complaint);
    }

    public void autoAssignUnassignedForCategory(String category) {
        if (category == null || category.isBlank()) return;
        List<Complaint> allComplaints = repository.findAll();

        for (Complaint c : allComplaints) {
            boolean isUnassigned = c.getAssignedWorkerId() == null || c.getAssignedWorkerId().isBlank();
            boolean sameCategory = category.equalsIgnoreCase(c.getCategory());
            boolean isOpen = "NOT_STARTED".equals(c.getStatus()) || "IN_PROGRESS".equals(c.getStatus());

            if (isUnassigned && sameCategory && isOpen) {
                User bestWorker = pickBestWorkerForCategory(category, allComplaints);
                if (bestWorker != null) {
                    applyWorker(c, bestWorker);
                    c.setUpdatedAt(Instant.now());
                    repository.save(c);
                }
            }
        }
    }

    public Complaint assignWorker(String complaintId, String workerId) {
        Complaint complaint = repository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (workerId == null || workerId.isBlank()) {
            applyWorker(complaint, null);
        } else {
            User worker = userRepository.findById(workerId)
                    .orElseThrow(() -> new IllegalArgumentException("Worker not found"));

            if (!Role.WORKER.equals(worker.getRole())) {
                throw new IllegalArgumentException("Selected user is not a worker");
            }
            if (complaint.getCategory() != null
                    && !complaint.getCategory().equalsIgnoreCase(worker.getSpecialty())) {
                throw new IllegalArgumentException("Worker specialty does not match complaint category");
            }

            applyWorker(complaint, worker);
        }

        complaint.setUpdatedAt(Instant.now());
        return repository.save(complaint);
    }

    public void unassignWorkerFromAll(String workerId) {
        if (workerId == null || workerId.isBlank()) return;
        List<Complaint> all = repository.findAll();
        for (Complaint c : all) {
            if (Objects.equals(workerId, c.getAssignedWorkerId())) {
                applyWorker(c, null);
                c.setUpdatedAt(Instant.now());
                repository.save(c);
            }
        }
    }

    public List<Complaint> getStudentComplaints(String studentId) {
        return repository.findByStudentIdOrderByCreatedAtDesc(studentId);
    }

    public List<Complaint> getAllComplaints() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public Complaint updateStudentComplaint(
            String id,
            String studentId,
            String category,
            String description,
            String photo) {

        Complaint complaint = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (!studentId.equals(complaint.getStudentId())) {
            throw new IllegalArgumentException("You can only edit your own complaints");
        }

        if (!"NOT_STARTED".equals(complaint.getStatus())) {
            throw new IllegalArgumentException("Cannot edit complaint once it is no longer Not Started");
        }

        boolean categoryChanged = complaint.getCategory() != null
                && !complaint.getCategory().equalsIgnoreCase(category);

        complaint.setCategory(category);
        complaint.setDescription(description);

        if (photo != null && !photo.isBlank()) {
            complaint.setPhoto(photo);
        }

        if (categoryChanged) {
            List<Complaint> allComplaints = repository.findAll();
            User bestWorker = pickBestWorkerForCategory(category, allComplaints);
            applyWorker(complaint, bestWorker);
        }

        complaint.setUpdatedAt(Instant.now());

        return repository.save(complaint);
    }

    public void deleteStudentComplaint(String id, String studentId) {
        Complaint complaint = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (!studentId.equals(complaint.getStudentId())) {
            throw new IllegalArgumentException("You can only delete your own complaints");
        }

        if (!"NOT_STARTED".equals(complaint.getStatus())) {
            throw new IllegalArgumentException("Cannot delete complaint once it is no longer Not Started");
        }

        repository.delete(complaint);
    }

    public Complaint updateStatus(
            String id,
            String status,
            String adminDescription,
            String proofPhoto) {

        Complaint complaint = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Complaint not found"));

        complaint.setStatus(status);

        if (adminDescription != null && !adminDescription.isBlank()) {
            complaint.setAdminDescription(adminDescription.trim());
        }

        if (proofPhoto != null && !proofPhoto.isBlank()) {
            complaint.setProofPhoto(proofPhoto);
        }

        complaint.setUpdatedAt(Instant.now());

        return repository.save(complaint);
    }
}
