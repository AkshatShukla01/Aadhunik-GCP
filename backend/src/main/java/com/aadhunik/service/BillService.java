package com.aadhunik.service;

import com.aadhunik.model.Bill;
import com.aadhunik.model.BillStatus;
import com.aadhunik.repository.BillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class BillService {

    private final BillRepository billRepository;
    private final CdrExportService cdrExportService;
    private final PdfExportService pdfExportService;
    private final EmailService emailService;
    private final FileStorageService storageService;

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    public Bill getBillById(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with ID: " + id));
    }

    @Transactional
    public Map<String, Object> createOrApproveBillWithDispatch(Bill bill, String exactPdfBase64) throws Exception {
        if (bill.getCreatedAt() == null) {
            bill.setCreatedAt(LocalDateTime.now());
        }
        bill.setPurgeDueDate(LocalDateTime.now().plusDays(15));
        if (bill.getStatus() == BillStatus.APPROVED) {
            bill.setApprovedAt(LocalDateTime.now());
        } else {
            bill.setStatus(BillStatus.DRAFT);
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

        // 3. Automated Email from aadhunikwater@gmail.com ONLY if client provided a valid email ID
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
}
