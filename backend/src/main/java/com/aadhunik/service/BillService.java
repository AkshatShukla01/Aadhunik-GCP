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
import java.time.Year;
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

            // Check if another APPROVED bill already claimed this bill number in between
            String requestedNum = bill.getBillNumber();
            boolean takenByOtherApproved = requestedNum != null && !requestedNum.isBlank()
                    && billRepository.findAll().stream()
                    .anyMatch(existing -> existing.getStatus() == BillStatus.APPROVED
                            && !existing.getId().equals(bill.getId())
                            && requestedNum.trim().replace(" ", "").equalsIgnoreCase(
                            existing.getBillNumber() != null ? existing.getBillNumber().trim().replace(" ", "") : ""
                    ));

            if (requestedNum == null || requestedNum.isBlank() || takenByOtherApproved) {
                bill.setBillNumber(generateNextPersistentBillNumber());
            }
        } else {
            bill.setStatus(BillStatus.DRAFT);
            // Only assign a number if this draft doesn't have one yet (editing keeps its existing number)
            if (bill.getBillNumber() == null || bill.getBillNumber().isBlank()) {
                bill.setBillNumber(generateNextPersistentBillNumber());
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

        // 3. Automated Email from aadhunikwater@gmail.com ONLY when APPROVED and valid clientEmail provided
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

    @Transactional
    public void renumberDraftBills() {
        String yearSuffix = String.valueOf(Year.now().getValue()).substring(2);

        List<Bill> allBills = billRepository.findAll();
        int maxApprovedSeq = allBills.stream()
                .filter(b -> b.getStatus() != BillStatus.DRAFT)
                .map(Bill::getBillNumber)
                .filter(num -> num != null && (num.trim().endsWith("/ " + yearSuffix) || num.trim().endsWith("/" + yearSuffix)))
                .mapToInt(num -> {
                    try {
                        return Integer.parseInt(num.split("/")[0].trim());
                    } catch (Exception e) {
                        return 0;
                    }
                })
                .max()
                .orElse(0);

        List<Bill> draftBills = allBills.stream()
                .filter(b -> b.getStatus() == BillStatus.DRAFT)
                .sorted(Comparator.comparing(Bill::getId))
                .toList();

        int nextSeq = maxApprovedSeq + 1;
        for (Bill draft : draftBills) {
            String newBillNumber = String.format("%02d / %s", nextSeq++, yearSuffix);
            if (!newBillNumber.equals(draft.getBillNumber())) {
                draft.setBillNumber(newBillNumber);
                billRepository.save(draft);
            }
        }
    }
}