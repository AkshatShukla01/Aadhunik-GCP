package com.aadhunik.repository;

import com.aadhunik.model.Bill;
import com.aadhunik.model.BillStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByBillNumber(String billNumber);
    List<Bill> findByStatusAndCreatedAtBefore(BillStatus status, LocalDateTime threshold);
    List<Bill> findByStatusOrderByCreatedAtDesc(BillStatus status);
    boolean existsByBillNumberAndStatus(String billNumber, String status);
}
