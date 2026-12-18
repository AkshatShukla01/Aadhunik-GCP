package com.aadhunik.scheduler;

import com.aadhunik.model.Bill;
import com.aadhunik.model.BillStatus;
import com.aadhunik.repository.BillRepository;
import com.aadhunik.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class BillPurgeScheduler {

    private final BillRepository billRepository;
    private final FileStorageService fileStorageService;

    @Scheduled(cron = "0 0 0 * * *")
    @Transactional
    public void execute15DayPurge() {
        LocalDateTime threshold = LocalDateTime.now().minusDays(15);
        List<Bill> expiredBills = billRepository.findByStatusAndCreatedAtBefore(BillStatus.APPROVED, threshold);

        for (Bill bill : expiredBills) {
            log.info("Purging 15-day expired bill ID: {}", bill.getId());
            if (bill.getCdrStoragePath() != null) fileStorageService.deleteFile(bill.getCdrStoragePath());
            if (bill.getPdfStoragePath() != null) fileStorageService.deleteFile(bill.getPdfStoragePath());
            bill.setStatus(BillStatus.PURGED);
            billRepository.save(bill);
        }
    }
}
