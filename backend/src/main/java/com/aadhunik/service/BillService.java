package com.aadhunik.service;

import com.aadhunik.model.Bill;
import com.aadhunik.model.BillStatus;
import com.aadhunik.repository.BillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class BillService {

    private final BillRepository billRepository;
    private final CdrExportService cdrExportService;
    private final PdfExportService pdfExportService;
    private final EmailService emailService;
    private final FileStorageService storageService;

    private static final Pattern SEQ_PATTERN = Pattern.compile("^(\\d+)");

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    public List<Bill> getRecentBills(int limit) {
        return billRepository.findAll().stream()
                .sorted(Comparator.comparing(
                        b -> b.getCreatedAt() != null ? b.getCreatedAt() : LocalDateTime.MIN,
                        Comparator.reverseOrder()
                ))
                .limit(limit)
                .toList();
    }

    public Bill getBillById(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with ID: " + id));
    }

    /**
     * Generates the next persistent bill number (e.g. "04 / 26") based ONLY on
     * APPROVED (dispatched) bills for the current year, so drafts never inflate the counter.
     */
    public String generateNextPersistentBillNumber() {
        String yr = String.valueOf(LocalDate.now().getYear()).substring(2);
        int maxSeq = 0;

        for (Bill b : billRepository.findAll()) {
            if (b.getStatus() == BillStatus.DRAFT || b.getBillNumber() == null) continue;
            String num = b.getBillNumber().trim();
            if (num.startsWith("DRAFT-")) continue;

            if (num.endsWith("/ " + yr) || num.endsWith("/" + yr)) {
                Matcher m = SEQ_PATTERN.matcher(num);
                if (m.find()) {
                    try {
                        int seq = Integer.parseInt(m.group(1));
                        if (seq > maxSeq) maxSeq = seq;
                    } catch (NumberFormatException ignored) {}
                }
            }
        }
        return String.format("%02d / %s", maxSeq + 1, yr);
    }

    @Transactional
    public Map<String, Object> createOrApproveBillWithDispatch(Bill bill, String exactPdfBase64) throws Exception {
        if (bill.getCreatedAt() == null) {
            bill.setCreatedAt(LocalDateTime.now());
        }
        bill.setPurgeDueDate(LocalDateTime.now().plusDays(15));

        if (bill.getStatus() == BillStatus.APPROVED) {
            bill.setApprovedAt(LocalDateTime.now());

            // Always assign a real sequential number if it's currently a DRAFT-* placeholder, blank,
            // or already claimed by another APPROVED bill
            String requestedNum = bill.getBillNumber();
            boolean isDraftPlaceholder = requestedNum == null
                    || requestedNum.isBlank()
                    || requestedNum.trim().startsWith("DRAFT-");

            boolean takenByOtherApproved = !isDraftPlaceholder
                    && billRepository.findAll().stream()
                    .anyMatch(existing -> existing.getStatus() == BillStatus.APPROVED
                            && !existing.getId().equals(bill.getId())
                            && requestedNum.trim().replace(" ", "").equalsIgnoreCase(
                            existing.getBillNumber() != null ? existing.getBillNumber().trim().replace(" ", "") : ""
                    ));

            if (isDraftPlaceholder || takenByOtherApproved) {
                bill.setBillNumber(generateNextPersistentBillNumber());
            }
        } else {
            bill.setStatus(BillStatus.DRAFT);

            // If editing an existing draft, KEEP its existing DRAFT-* number
            if (bill.getId() != null) {
                Bill existing = billRepository.findById(bill.getId()).orElse(null);
                if (existing != null && existing.getBillNumber() != null && existing.getBillNumber().startsWith("DRAFT-")) {
                    bill.setBillNumber(existing.getBillNumber());
                } else {
                    bill.setBillNumber("DRAFT-" + (System.currentTimeMillis() % 1000000));
                }
            } else {
                // Brand-new draft gets a unique DRAFT-* identifier so multiple drafts never clash
                bill.setBillNumber("DRAFT-" + (System.currentTimeMillis() % 1000000));
            }
        }

        // 1. Generate and store CorelDRAW 12 (.cdr) file
        String cdrPath = cdrExportService.generateCdrVectorFile(bill);
        bill.setCdrStoragePath(cdrPath);

        // 2. Use exact visual A4 PDF rendered by frontend if present, otherwise generate server-side A4 PDF
        byte[] pdfBytes;
        if (exactPdfBase64 != null && !exactPdfBase64.isBlank()) {
            String cleanBase64 = exactPdfBase64.contains(",")
                    ? exactPdfBase64.substring(exactPdfBase64.indexOf(",") + 1)
                    : exactPdfBase64;
            pdfBytes = Base64.getDecoder().decode(cleanBase64);
        } else {
            pdfBytes = pdfExportService.generateBillPdfBytes(bill);
        }

        String pdfPath = pdfExportService.saveBillPdfFile(bill, pdfBytes);
        bill.setPdfStoragePath(pdfPath);

        Bill saved = billRepository.save(bill);

        // 3. Automated Email ONLY when APPROVED and valid clientEmail provided
        boolean emailProvided = emailService.isValidEmail(saved.getClientEmail());
        boolean emailSent = false;
        if (saved.getStatus() == BillStatus.APPROVED && emailProvided) {
            emailSent = emailService.sendInvoicePdfEmail(saved, pdfBytes);
        }

        log.info("Saved Bill #{} (Status: {}, EmailProvided: {}, EmailSent: {})",
                saved.getBillNumber(), saved.getStatus(), emailProvided, emailSent);

        Map<String, Object> result = new HashMap<>();
        result.put("bill", saved);
        result.put("emailProvided", emailProvided);
        result.put("emailSent", emailSent);
        return result;
    }

    @Transactional
    public Bill updateCdrFile(Long id, byte[] fileContent) throws Exception {
        Bill bill = getBillById(id);
        String filename = "bill_" + bill.getBillNumber().replace("/", "_").replace(" ", "") + "_custom.cdr";
        String path = storageService.saveFile(filename, fileContent);
        bill.setCdrStoragePath(path);
        return billRepository.save(bill);
    }

    public boolean deleteDraftBill(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bill not found with id: " + id));

        if (bill.getStatus() != BillStatus.DRAFT) {
            throw new IllegalStateException(
                    "Cannot delete Bill #" + bill.getBillNumber() + " because it is already " + bill.getStatus() + ". Only DRAFT bills can be deleted."
            );
        }

        billRepository.delete(bill);
        return true;
    }
}