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
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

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

    @GetMapping("/next-number")
    public ResponseEntity<Map<String, String>> getNextBillNumber() {
        long count = billRepository.count() + 1;
        String yr = String.valueOf(LocalDate.now().getYear()).substring(2);
        String nextNo = String.format("%02d / %s", count, yr);
        return ResponseEntity.ok(Map.of("nextBillNumber", nextNo));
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
            long count = billRepository.count() + 1;
            String yr = String.valueOf(LocalDate.now().getYear()).substring(2);
            bill.setBillNumber(String.format("%02d / %s", count, yr));
        }

        Map<String, Object> dispatchResult = billService.createOrApproveBillWithDispatch(bill, exactPdfBase64);
        Bill saved = (Bill) dispatchResult.get("bill");

        if (jobId != null) {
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
        String filename = "Aadhunik_Invoice_" + bill.getBillNumber().replace("/", "_").replace(" ", "") + ".pdf";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @PostMapping("/export-cdr")
    public ResponseEntity<byte[]> exportCdrFile(@RequestBody Bill bill) throws Exception {
        String cdrPath = cdrExportService.generateCdrVectorFile(bill);
        byte[] cdrBytes = Files.readAllBytes(Path.of(cdrPath));
        String filename = "Aadhunik_Bill_" + (bill.getBillNumber() != null ? bill.getBillNumber().replace("/", "_").replace(" ", "") : "draft") + ".cdr";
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
}
