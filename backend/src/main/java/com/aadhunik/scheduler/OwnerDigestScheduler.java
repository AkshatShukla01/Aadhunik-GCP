package com.aadhunik.scheduler;

import com.aadhunik.model.Bill;
import com.aadhunik.model.BillStatus;
import com.aadhunik.repository.BillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class OwnerDigestScheduler {

    private final BillRepository billRepository;

    @Value("${app.owner.phone}")
    private String ownerPhone;

    @Scheduled(cron = "0 0 8 */10 * *")
    public void executeTenDayDigest() {
        log.info("Compiling 10-day owner digest notification for {}", ownerPhone);
        LocalDateTime purgeWarning = LocalDateTime.now().minusDays(10);
        List<Bill> expiringSoon = billRepository.findByStatusAndCreatedAtBefore(BillStatus.APPROVED, purgeWarning);
        log.info("Digest summary: {} bills expiring in <= 5 days.", expiringSoon.size());
    }
}
