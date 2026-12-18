package com.aadhunik.service;

import com.aadhunik.model.Bill;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PdfExportService {

    private final FileStorageService storageService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String LOGO_URL = "https://res.cloudinary.com/jt0blqgn/image/upload/v1797140774/Picsart_26-12-12_16-07-22-990.png";

    public byte[] generateBillPdfBytes(Bill bill) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 28, 28, 28, 28);
        PdfWriter.getInstance(document, baos);
        document.open();

        Font titleFont = new Font(Font.HELVETICA, 15, Font.BOLD, Color.BLACK);
        Font subBoldFont = new Font(Font.HELVETICA, 9, Font.BOLD, Color.BLACK);
        Font normalFont = new Font(Font.HELVETICA, 9, Font.NORMAL, Color.BLACK);
        Font smallBoldFont = new Font(Font.HELVETICA, 8, Font.BOLD, Color.BLACK);
        Font smallFont = new Font(Font.HELVETICA, 8, Font.NORMAL, Color.BLACK);
        Font whiteBadgeFont = new Font(Font.HELVETICA, 8, Font.BOLD, Color.WHITE);

        // Outer Frame Table
        PdfPTable outerBox = new PdfPTable(1);
        outerBox.setWidthPercentage(100);
        PdfPCell outerCell = new PdfPCell();
        outerCell.setBorderWidth(1.5f);
        outerCell.setBorderColor(Color.BLACK);
        outerCell.setPadding(12f);

        // 1. HEADER TABLE (Left: Logo + Title + Address + Mobile | Right: Bill No, Date, W.O. No)
        PdfPTable headerTable = new PdfPTable(new float[]{68f, 32f});
        headerTable.setWidthPercentage(100);

        PdfPCell leftHeader = new PdfPCell();
        leftHeader.setBorder(Rectangle.BOTTOM);
        leftHeader.setBorderWidthBottom(1.5f);
        leftHeader.setPaddingBottom(8f);
        leftHeader.setVerticalAlignment(Element.ALIGN_MIDDLE);

        PdfPTable brandInner = new PdfPTable(new float[]{18f, 82f});
        brandInner.setWidthPercentage(100);

        PdfPCell logoCell = new PdfPCell();
        logoCell.setBorder(Rectangle.NO_BORDER);
        logoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        logoCell.setHorizontalAlignment(Element.ALIGN_CENTER);
        try {
            Image logo = Image.getInstance(URI.create(LOGO_URL).toURL());
            logo.scaleToFit(46, 46);
            logoCell.addElement(logo);
        } catch (Exception e) {
            log.warn("Could not fetch remote logo for PDF, continuing without image: {}", e.getMessage());
        }
        brandInner.addCell(logoCell);

        PdfPCell textCell = new PdfPCell();
        textCell.setBorder(Rectangle.NO_BORDER);
        textCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        Paragraph pTitle = new Paragraph("AADHUNIK WATER CARE SERVICES", titleFont);
        pTitle.setAlignment(Element.ALIGN_CENTER);
        Paragraph pAddr = new Paragraph("83/2, Raoji Bazar, Juni Indore, INDORE (M.P) - 452007", smallBoldFont);
        pAddr.setAlignment(Element.ALIGN_CENTER);
        pAddr.setSpacingBefore(2f);
        Paragraph pMob = new Paragraph("Mobile : 9993096959", subBoldFont);
        pMob.setAlignment(Element.ALIGN_CENTER);
        pMob.setSpacingBefore(2f);
        textCell.addElement(pTitle);
        textCell.addElement(pAddr);
        textCell.addElement(pMob);
        brandInner.addCell(textCell);

        leftHeader.addElement(brandInner);
        headerTable.addCell(leftHeader);

        PdfPCell rightHeader = new PdfPCell();
        rightHeader.setBorder(Rectangle.LEFT | Rectangle.BOTTOM);
        rightHeader.setBorderWidthLeft(1.5f);
        rightHeader.setBorderWidthBottom(1.5f);
        rightHeader.setPaddingLeft(8f);
        rightHeader.setPaddingBottom(8f);
        rightHeader.setVerticalAlignment(Element.ALIGN_MIDDLE);
        rightHeader.addElement(new Paragraph("Bill No. : " + safe(bill.getBillNumber()), subBoldFont));
        Paragraph pDate = new Paragraph("Date : " + safe(bill.getBillDate()), normalFont);
        pDate.setSpacingBefore(4f);
        rightHeader.addElement(pDate);
        Paragraph pWo = new Paragraph("W.O. No. : " + (bill.getWorkOrderNumber() != null && !bill.getWorkOrderNumber().isBlank() ? bill.getWorkOrderNumber() : "................"), normalFont);
        pWo.setSpacingBefore(4f);
        rightHeader.addElement(pWo);
        headerTable.addCell(rightHeader);

        outerCell.addElement(headerTable);

        // 2. RECEIPT TITLE
        Paragraph receiptHeading = new Paragraph("INVOICE CUM PAYMENT RECEIPT", new Font(Font.HELVETICA, 10, Font.BOLD | Font.UNDERLINE, Color.BLACK));
        receiptHeading.setAlignment(Element.ALIGN_CENTER);
        receiptHeading.setSpacingBefore(6f);
        receiptHeading.setSpacingAfter(6f);
        outerCell.addElement(receiptHeading);

        // 3. CLIENT DETAILS
        Paragraph pInst = new Paragraph("Institution Name & Address : " + safe(bill.getInstitutionName()), subBoldFont);
        outerCell.addElement(pInst);
        if (bill.getInstitutionAddress() != null && !bill.getInstitutionAddress().isBlank()) {
            Paragraph pInstAddr = new Paragraph(bill.getInstitutionAddress(), normalFont);
            pInstAddr.setSpacingBefore(2f);
            outerCell.addElement(pInstAddr);
        }
        Paragraph pContact = new Paragraph(
                "Mob. : " + safe(bill.getClientMobile()) + "          Email : " + safe(bill.getClientEmail()),
                normalFont
        );
        pContact.setSpacingBefore(3f);
        outerCell.addElement(pContact);

        // 4. JOB DETAIL
        PdfPTable jobBadgeTable = new PdfPTable(new float[]{18f, 82f});
        jobBadgeTable.setWidthPercentage(100);
        jobBadgeTable.setSpacingBefore(6f);
        jobBadgeTable.setSpacingAfter(6f);
        PdfPCell badgeCell = new PdfPCell(new Phrase("JOB DETAIL", whiteBadgeFont));
        badgeCell.setBackgroundColor(Color.BLACK);
        badgeCell.setHorizontalAlignment(Element.ALIGN_CENTER);
        badgeCell.setPadding(3f);
        jobBadgeTable.addCell(badgeCell);

        PdfPCell jobValCell = new PdfPCell(new Phrase(safe(bill.getJobDetail()), subBoldFont));
        jobValCell.setBorder(Rectangle.BOTTOM);
        jobValCell.setPadding(3f);
        jobBadgeTable.addCell(jobValCell);
        outerCell.addElement(jobBadgeTable);

        // 5. LINE ITEMS TABLE
        List<Map<String, Object>> cols = parseJsonList(bill.getColumnsJson());
        List<Map<String, Object>> rows = parseJsonList(bill.getLineItemsJson());
        int colCount = cols.isEmpty() ? 7 : cols.size();

        PdfPTable itemTable = new PdfPTable(colCount);
        itemTable.setWidthPercentage(100);

        if (cols.isEmpty()) {
            String[] defaults = {"No.", "Location", "Tank Type", "Qnt.", "Capacity", "Rate", "Amount"};
            for (String h : defaults) {
                PdfPCell hc = new PdfPCell(new Phrase(h, smallBoldFont));
                hc.setBackgroundColor(new Color(244, 244, 245));
                hc.setHorizontalAlignment(Element.ALIGN_CENTER);
                hc.setPadding(4f);
                itemTable.addCell(hc);
            }
        } else {
            for (Map<String, Object> c : cols) {
                String label = String.valueOf(c.getOrDefault("labelEn", ""));
                PdfPCell hc = new PdfPCell(new Phrase(label, smallBoldFont));
                hc.setBackgroundColor(new Color(244, 244, 245));
                hc.setHorizontalAlignment(Element.ALIGN_CENTER);
                hc.setPadding(4f);
                itemTable.addCell(hc);
            }
        }

        for (Map<String, Object> r : rows) {
            if (cols.isEmpty()) {
                String[] keys = {"no", "location", "tankType", "qnt", "capacity", "rate", "amount"};
                for (String k : keys) {
                    PdfPCell dc = new PdfPCell(new Phrase(String.valueOf(r.getOrDefault(k, "")), smallFont));
                    dc.setPadding(4f);
                    if ("amount".equals(k)) dc.setHorizontalAlignment(Element.ALIGN_RIGHT);
                    itemTable.addCell(dc);
                }
            } else {
                for (Map<String, Object> c : cols) {
                    String k = String.valueOf(c.get("key"));
                    PdfPCell dc = new PdfPCell(new Phrase(String.valueOf(r.getOrDefault(k, "")), smallFont));
                    dc.setPadding(4f);
                    if ("amount".equals(k)) dc.setHorizontalAlignment(Element.ALIGN_RIGHT);
                    itemTable.addCell(dc);
                }
            }
        }

        // TOTAL ROW
        PdfPCell totalLabelCell = new PdfPCell(new Phrase("TOTAL", smallBoldFont));
        totalLabelCell.setColspan(Math.max(1, colCount - 1));
        totalLabelCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totalLabelCell.setBackgroundColor(new Color(250, 250, 250));
        totalLabelCell.setPadding(4f);
        itemTable.addCell(totalLabelCell);

        PdfPCell totalValCell = new PdfPCell(new Phrase(String.format("%.2f", bill.getSubTotal() != null ? bill.getSubTotal() : 0.0), smallBoldFont));
        totalValCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totalValCell.setBackgroundColor(new Color(250, 250, 250));
        totalValCell.setPadding(4f);
        itemTable.addCell(totalValCell);

        if (Boolean.TRUE.equals(bill.getGstEnabled())) {
            addTaxRow(itemTable, colCount, "CGST (" + safeNum(bill.getCgstPercent()) + "%)", bill.getCgstAmount(), smallFont);
            addTaxRow(itemTable, colCount, "SGST (" + safeNum(bill.getSgstPercent()) + "%)", bill.getSgstAmount(), smallFont);
            addTaxRow(itemTable, colCount, "IGST (" + safeNum(bill.getIgstPercent()) + "%)", bill.getIgstAmount(), smallFont);

            PdfPCell gtLabel = new PdfPCell(new Phrase("GRAND TOTAL", smallBoldFont));
            gtLabel.setColspan(Math.max(1, colCount - 1));
            gtLabel.setHorizontalAlignment(Element.ALIGN_RIGHT);
            gtLabel.setBackgroundColor(new Color(244, 244, 245));
            gtLabel.setPadding(4f);
            itemTable.addCell(gtLabel);

            PdfPCell gtVal = new PdfPCell(new Phrase(String.format("%.2f", bill.getGrandTotal() != null ? bill.getGrandTotal() : 0.0), smallBoldFont));
            gtVal.setHorizontalAlignment(Element.ALIGN_RIGHT);
            gtVal.setBackgroundColor(new Color(244, 244, 245));
            gtVal.setPadding(4f);
            itemTable.addCell(gtVal);
        }

        outerCell.addElement(itemTable);

        // 6. PAYMENT DETAILS & AMOUNT IN WORDS
        Paragraph pWords = new Paragraph("Payment Details : Amount in Word : " + safe(bill.getAmountInWords()), subBoldFont);
        pWords.setSpacingBefore(8f);
        outerCell.addElement(pWords);

        Paragraph pBankRef = new Paragraph(
                "Bank Name & Branch : " + safe(bill.getPaymentBankBranch()) + "       Cheque No. : " + safe(bill.getChequeNo()),
                normalFont
        );
        pBankRef.setSpacingBefore(3f);
        outerCell.addElement(pBankRef);

        // Optional Bank Account Details
        if (bill.getBankDetailsJson() != null && !bill.getBankDetailsJson().isBlank()) {
            try {
                Map<String, Object> bankMap = objectMapper.readValue(bill.getBankDetailsJson(), new TypeReference<>() {});
                Paragraph pBankInfo = new Paragraph(
                        "Bank Account Details — Name: " + safe(String.valueOf(bankMap.getOrDefault("bankHolderName", ""))) +
                                " | A/C: " + safe(String.valueOf(bankMap.getOrDefault("bankAccountNo", ""))) +
                                " | IFSC: " + safe(String.valueOf(bankMap.getOrDefault("bankIfscCode", ""))) +
                                " | Branch: " + safe(String.valueOf(bankMap.getOrDefault("bankBranchName", ""))),
                        smallBoldFont
                );
                pBankInfo.setSpacingBefore(4f);
                outerCell.addElement(pBankInfo);
            } catch (Exception ignored) {}
        }

        // 7. FOOTER (Thank You + Stamp + Executive Name & Sign)
        PdfPTable footerTable = new PdfPTable(new float[]{40f, 60f});
        footerTable.setWidthPercentage(100);
        footerTable.setSpacingBefore(14f);

        PdfPCell thankCell = new PdfPCell(new Phrase("Thank You", new Font(Font.HELVETICA, 9, Font.BOLDITALIC, Color.BLACK)));
        thankCell.setBorder(Rectangle.TOP);
        thankCell.setPaddingTop(8f);
        thankCell.setVerticalAlignment(Element.ALIGN_BOTTOM);
        footerTable.addCell(thankCell);

        PdfPCell signCell = new PdfPCell();
        signCell.setBorder(Rectangle.TOP);
        signCell.setPaddingTop(8f);
        signCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        Paragraph pFor = new Paragraph("For, AADHUNIK WATER CARE SERVICES", subBoldFont);
                pFor.setAlignment(Element.ALIGN_RIGHT);
        signCell.addElement(pFor);

        try {
            java.io.InputStream stampStream = getClass().getClassLoader().getResourceAsStream("stamp.png");
            if (stampStream != null) {
                Image stampImg = Image.getInstance(stampStream.readAllBytes());
                stampImg.scaleToFit(62, 62);
                stampImg.setAlignment(Element.ALIGN_RIGHT);
                signCell.addElement(stampImg);
            } else {
                Path localStamp = Path.of("../frontend/public/stamp.png");
                if (Files.exists(localStamp)) {
                    Image stampImg = Image.getInstance(localStamp.toAbsolutePath().toString());
                    stampImg.scaleToFit(62, 62);
                    stampImg.setAlignment(Element.ALIGN_RIGHT);
                    signCell.addElement(stampImg);
                }
            }
        } catch (Exception ignored) {}

        Paragraph pExec = new Paragraph("Executive Name & Sign", smallBoldFont);
        pExec.setAlignment(Element.ALIGN_RIGHT);
        pExec.setSpacingBefore(4f);
        signCell.addElement(pExec);
        footerTable.addCell(signCell);

        outerCell.addElement(footerTable);
        outerBox.addCell(outerCell);
        document.add(outerBox);
        document.close();
        return baos.toByteArray();
    }

    public String saveBillPdfFile(Bill bill, byte[] pdfBytes) throws Exception {
        String filename = "Invoice_" + bill.getBillNumber().replace("/", "_").replace(" ", "") + ".pdf";
        return storageService.saveFile(filename, pdfBytes);
    }

    private void addTaxRow(PdfPTable table, int colCount, String label, Double val, Font font) {
        PdfPCell lc = new PdfPCell(new Phrase(label, font));
        lc.setColspan(Math.max(1, colCount - 1));
        lc.setHorizontalAlignment(Element.ALIGN_RIGHT);
        lc.setPadding(3f);
        table.addCell(lc);

        PdfPCell vc = new PdfPCell(new Phrase(String.format("%.2f", val != null ? val : 0.0), font));
        vc.setHorizontalAlignment(Element.ALIGN_RIGHT);
        vc.setPadding(3f);
        table.addCell(vc);
    }

    private List<Map<String, Object>> parseJsonList(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private String safe(String val) {
        return val != null ? val : "";
    }

    private String safeNum(Double val) {
        return val != null ? String.valueOf(val) : "0";
    }
}
