package com.aadhunik.repository;

import com.aadhunik.model.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findByStatusOrderByCreatedAtDesc(String status);
    Optional<Enquiry> findBySubmissionToken(String submissionToken);
    Optional<Enquiry> findFirstByPhoneAndFullNameIgnoreCaseAndStatusAndCreatedAtAfter(
            String phone, String fullName, String status, LocalDateTime after);
}
