package com.aadhunik.controller;

import com.aadhunik.model.Enquiry;
import com.aadhunik.model.SiteJob;
import com.aadhunik.repository.EnquiryRepository;
import com.aadhunik.repository.SiteJobRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/enquiries")
@RequiredArgsConstructor
@Slf4j
public class EnquiryController {

    private final EnquiryRepository enquiryRepository;
    private final SiteJobRepository siteJobRepository;

    @GetMapping("/pending")
    public ResponseEntity<List<Enquiry>> getPendingEnquiries() {
        return ResponseEntity.ok(enquiryRepository.findByStatusOrderByCreatedAtDesc("PENDING"));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> submitEnquiry(@Valid @RequestBody Enquiry enquiry) {
        String normalizedPhone = enquiry.getPhone().replaceAll("[^0-9]", "");
        if (normalizedPhone.length() > 10) {
            normalizedPhone = normalizedPhone.substring(normalizedPhone.length() - 10);
        }
        enquiry.setPhone(normalizedPhone);
        enquiry.setFullName(enquiry.getFullName().trim());
        enquiry.setAddress(enquiry.getAddress().trim());

        if (enquiry.getPreferredDate() != null
                && !enquiry.getPreferredDate().isBlank()
                && !"Flexible".equalsIgnoreCase(enquiry.getPreferredDate())) {
            LocalDate parsedDate = LocalDate.parse(enquiry.getPreferredDate());
            if (parsedDate.isBefore(LocalDate.now())) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Preferred date cannot be in the past."));
            }
        }

        // Idempotency token check: prevents duplicate DB inserts on double-click or network retry
        if (enquiry.getSubmissionToken() != null && !enquiry.getSubmissionToken().isBlank()) {
            Optional<Enquiry> existingByToken = enquiryRepository.findBySubmissionToken(enquiry.getSubmissionToken());
            if (existingByToken.isPresent()) {
                log.info("Duplicate enquiry request blocked via token: {}", enquiry.getSubmissionToken());
                return ResponseEntity.ok(existingByToken.get());
            }
        }

        // Recent identical submission guard (within 2 minutes)
        Optional<Enquiry> recentDuplicate = enquiryRepository
                .findFirstByPhoneAndFullNameIgnoreCaseAndStatusAndCreatedAtAfter(
                        normalizedPhone,
                        enquiry.getFullName(),
                        "PENDING",
                        LocalDateTime.now().minusMinutes(2)
                );
        if (recentDuplicate.isPresent()) {
            log.info("Duplicate pending enquiry blocked for phone: {}", normalizedPhone);
            return ResponseEntity.ok(recentDuplicate.get());
        }

        enquiry.setStatus("PENDING");
        if (enquiry.getTotalTanks() == null || enquiry.getTotalTanks() < 1) {
            enquiry.setTotalTanks(1);
        }
        enquiry.setCreatedAt(LocalDateTime.now());
        Enquiry saved = enquiryRepository.save(enquiry);
        log.info("New customer enquiry received (ID: {}) - awaiting owner approval.", saved.getId());
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/{id}/approve")
    @Transactional
    public ResponseEntity<SiteJob> approveEnquiry(@PathVariable Long id) {
        Enquiry enquiry = enquiryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enquiry not found"));

        String fullLocation = (enquiry.getAddress() != null && !enquiry.getAddress().isBlank())
                ? enquiry.getAddress()
                : enquiry.getPropertyCategory();

        String initialDate = (enquiry.getPreferredDate() != null && !"Flexible".equalsIgnoreCase(enquiry.getPreferredDate()))
                ? enquiry.getPreferredDate()
                : null;

        SiteJob job = SiteJob.builder()
                .clientName(enquiry.getFullName())
                .location(fullLocation)
                .phone(enquiry.getPhone())
                .email(enquiry.getEmail())
                .tanksJson(enquiry.getTanksJson())
                .totalTanks(enquiry.getTotalTanks() != null ? enquiry.getTotalTanks() : 1)
                .completedTanks(0)
                .completedToday(0)
                .stage("Lead Received")
                .scheduledDate(initialDate)
                .scheduledAt(initialDate != null ? LocalDateTime.now() : null)
                .updatedAt(LocalDateTime.now())
                .build();

        SiteJob savedJob = siteJobRepository.save(job);
        enquiryRepository.delete(enquiry);
        log.info("Enquiry ID {} approved and moved to Lead Received (Job ID: {}).", id, savedJob.getId());
        return ResponseEntity.ok(savedJob);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> rejectAndPurgeEnquiry(@PathVariable Long id) {
        enquiryRepository.deleteById(id);
        log.info("Enquiry ID {} rejected and permanently removed from database.", id);
        return ResponseEntity.noContent().build();
    }
}
