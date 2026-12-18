package com.aadhunik.controller;

import com.aadhunik.model.SiteJob;
import com.aadhunik.repository.SiteJobRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class SiteOperationsController {

    private final SiteJobRepository siteJobRepository;

    @GetMapping
    public ResponseEntity<List<SiteJob>> getJobs() {
        return ResponseEntity.ok(siteJobRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createJob(@Valid @RequestBody SiteJob job) {
        job.setClientName(job.getClientName().trim());
        job.setLocation(job.getLocation().trim());

        if (job.getPhone() != null && !job.getPhone().isBlank()) {
            String digits = job.getPhone().replaceAll("[^0-9]", "");
            if (digits.length() > 10) {
                digits = digits.substring(digits.length() - 10);
            }
            job.setPhone(digits);
        }

        if (job.getStage() == null || job.getStage().isBlank()) {
            job.setStage("Lead Received");
        }
        if (job.getTotalTanks() == null || job.getTotalTanks() < 1 || job.getTotalTanks() > 50) {
            return ResponseEntity.badRequest().body(Map.of("message", "Number of tanks must be between 1 and 50."));
        }
        if (job.getCompletedTanks() == null) job.setCompletedTanks(0);
        if (job.getCompletedToday() == null) job.setCompletedToday(0);

        if (job.getScheduledDate() != null && !job.getScheduledDate().isBlank()) {
            LocalDate parsed = LocalDate.parse(job.getScheduledDate());
            if (parsed.isBefore(LocalDate.now())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Scheduled date cannot be in the past."));
            }
            job.setScheduledAt(LocalDateTime.now());
        }
        job.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(siteJobRepository.save(job));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<?> updateTankProgress(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload) {
        SiteJob job = siteJobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (payload.containsKey("tanksJson")) {
            job.setTanksJson((String) payload.get("tanksJson"));
        }
        if (payload.containsKey("completedTanks")) {
            job.setCompletedTanks(((Number) payload.get("completedTanks")).intValue());
        }
        if (payload.containsKey("completedToday")) {
            job.setCompletedToday(((Number) payload.get("completedToday")).intValue());
        }
        if (payload.containsKey("scheduledDate")) {
            String newSched = (String) payload.get("scheduledDate");
            if (newSched != null && !newSched.isBlank()) {
                LocalDate parsed = LocalDate.parse(newSched);
                if (parsed.isBefore(LocalDate.now())) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Scheduled date cannot be in the past."));
                }
                job.setScheduledAt(LocalDateTime.now());
            }
            job.setScheduledDate(newSched);
        }
        if (payload.containsKey("billSourceType")) {
            job.setBillSourceType((String) payload.get("billSourceType"));
        }
        if (payload.containsKey("stage")) {
            String newStage = (String) payload.get("stage");
            if ("Completed".equalsIgnoreCase(newStage) && job.getCompletedTanks() < job.getTotalTanks()) {
                return ResponseEntity.badRequest().body(Map.of("message", "All tanks must be completed before marking job Completed."));
            }
            job.setStage(newStage);
            if ("Completed".equalsIgnoreCase(newStage)) {
                job.setCompletedAt(LocalDateTime.now());
            }
        }
        job.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(siteJobRepository.save(job));
    }

    @PostMapping("/{id}/end-task")
    public ResponseEntity<SiteJob> endTaskWithoutBill(@PathVariable Long id) {
        SiteJob job = siteJobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setStage("Ended");
        job.setBillSourceType("ENDED_WITHOUT_BILL");
        job.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(siteJobRepository.save(job));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        siteJobRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
