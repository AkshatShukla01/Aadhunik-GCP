package com.aadhunik.controller;

import com.aadhunik.model.Bill;
import com.aadhunik.repository.BillRepository;
import com.aadhunik.repository.SiteJobRepository;
import com.aadhunik.service.BillService;
import com.aadhunik.service.CdrExportService;
import com.aadhunik.service.PdfExportService;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import com.aadhunik.model.BillStatus;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/bills")
@RequiredArgsConstructor
public class BillController {

    private final BillService billService;
    private final BillRepository billRepository;
    private final SiteJobRepository siteJobRepository;
    private final CdrExportService cdrExportService;
    private final PdfExportService pdfExportService;

    @GetMapping
    public ResponseEntity<List<Bill>> getAllBills() {
        return ResponseEntity.ok(billService.getAllBills());
    }

    @GetMapping("/recent")
    public ResponseEntity<List<Bill>> getRecentBills() {
        return ResponseEntity.ok(billService.getRecentBills(10));
    }

    @GetMapping("/next-number")
    public ResponseEntity<Map<String, String>> getNextBillNumber() {
        return ResponseEntity.ok(Map.of("nextBillNumber", billService.generateNextPersistentBillNumber()));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, Object>> createOrApproveBill(
            @RequestBody Map<String, Object> payload,
            @RequestParam(value = "jobId", required = false) Long jobId) throws Exception {

        String exactPdfBase64 = payload.get("exactPdfBase64") != null
                ? String.valueOf(payload.get("exactPdfBase64"))
                : null;

        ObjectMapper mapper = new ObjectMapper()
                .registerModule(new JavaTimeModule())
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

        Bill bill = mapper.convertValue(payload, Bill.class);

        if (bill.getBillNumber() == null || bill.getBillNumber().isBlank()) {
            bill.setBillNumber(billService.generateNextPersistentBillNumber());
        }

        Map<String, Object> dispatchResult = billService.createOrApproveBillWithDispatch(bill, exactPdfBase64);
        Bill saved = (Bill) dispatchResult.get("bill");

        // Only move linked SiteJob to Billed when bill is APPROVED (not DRAFT)
        if (jobId != null && "APPROVED".equalsIgnoreCase(String.valueOf(saved.getStatus()))) {
            siteJobRepository.findById(jobId).ifPresent(job -> {
                job.setStage("Billed");
                job.setBillSourceType(saved.getBillSourceType());
                job.setBillNumberRef(saved.getBillNumber());
                job.setUpdatedAt(LocalDateTime.now());
                siteJobRepository.save(job);
            });
        }
        return ResponseEntity.ok(dispatchResult);
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadBillPdf(@PathVariable Long id) throws Exception {
        Bill bill = billService.getBillById(id);
        byte[] pdfBytes;
        if (bill.getPdfStoragePath() != null && Files.exists(Path.of(bill.getPdfStoragePath()))) {
            pdfBytes = Files.readAllBytes(Path.of(bill.getPdfStoragePath()));
        } else {
            pdfBytes = pdfExportService.generateBillPdfBytes(bill);
        }
        String safeName = sanitizeFilename(bill.getInstitutionName());
        String safeNo = sanitizeFilename(bill.getBillNumber());
        String filename = safeName + "_" + safeNo + ".pdf";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @PostMapping("/export-cdr")
    public ResponseEntity<byte[]> exportCdrFile(@RequestBody Bill bill) throws Exception {
        String cdrPath = cdrExportService.generateCdrVectorFile(bill);
        byte[] cdrBytes = Files.readAllBytes(Path.of(cdrPath));
        String safeName = sanitizeFilename(bill.getInstitutionName());
        String safeNo = sanitizeFilename(bill.getBillNumber());
        String filename = safeName + "_" + safeNo + ".cdr";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(cdrBytes);
    }

    @PostMapping("/{id}/upload-cdr")
    public ResponseEntity<Bill> uploadModifiedCdr(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws Exception {
        return ResponseEntity.ok(billService.updateCdrFile(id, file.getBytes()));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, String>> deleteBill(@PathVariable Long id) {
        Bill bill = billService.getBillById(id);

        // Block deletion if bill is not a DRAFT (keeps approved/dispatched bills and bill numbering safe)
        if (bill.getStatus() != BillStatus.DRAFT) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of(
                            "message", "Cannot delete Bill #" + bill.getBillNumber() + " (" + bill.getStatus() + "). Only DRAFT bills can be deleted.",
                            "id", String.valueOf(id)
                    ));
        }

        try {
            if (bill.getPdfStoragePath() != null) {
                Files.deleteIfExists(Path.of(bill.getPdfStoragePath()));
            }
            if (bill.getCdrStoragePath() != null) {
                Files.deleteIfExists(Path.of(bill.getCdrStoragePath()));
            }
        } catch (Exception ignored) {}

        billRepository.delete(bill);
        billService.renumberDraftBills(); // <-- Re-numbers remaining drafts (e.g., 10/26 -> 09/26)
        return ResponseEntity.ok(Map.of("message", "Draft bill deleted", "id", String.valueOf(id)));
    }


    private String sanitizeFilename(String input) {
        if (input == null || input.isBlank()) return "Client";
        return input.trim()
                .replaceAll("[\\\\/:*?\"<>|]+", "_")
                .replaceAll("\\s+", "_");
    }
}
