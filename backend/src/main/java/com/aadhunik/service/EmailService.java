package com.aadhunik.service;

import com.aadhunik.model.Bill;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.owner.email:aadhunikwater@gmail.com}")
    private String fromEmail;

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");

    public boolean isValidEmail(String email) {
        return email != null && !email.isBlank() && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    /**
     * Sends automated invoice email with generated PDF attached from aadhunikwater@gmail.com.
     * Strictly sends ONLY if clientEmail is present and valid.
     * Returns true if sent successfully, false if skipped or failed (so frontend can fall back to local PDF download).
     */
    public boolean sendInvoicePdfEmail(Bill bill, byte[] pdfBytes) {
        String recipient = bill.getClientEmail();
        if (!isValidEmail(recipient)) {
            log.info("Skipping email dispatch for Bill #{} — client did not provide a valid email address.", bill.getBillNumber());
            return false;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, "Aadhunik Water Care Services");
            helper.setTo(recipient.trim());
            helper.setSubject("Invoice #" + bill.getBillNumber() + " - Aadhunik Water Care Services");

            String body = "Dear " + bill.getInstitutionName() + ",\n\n"
                    + "Thank you for choosing Aadhunik Water Care Services for your water tank sanitation & purification.\n\n"
                    + "Please find attached your official Invoice Cum Payment Receipt (Bill No: " + bill.getBillNumber() + ", Date: " + bill.getBillDate() + ").\n"
                    + "Total Payable Amount: Rs. " + String.format("%.2f", bill.getGrandTotal()) + " (" + bill.getAmountInWords() + ")\n\n"
                    + "For any queries, contact us at +91 99930 96959.\n\n"
                    + "Warm Regards,\n"
                    + "Aadhunik Water Care Services\n"
                    + "83/2, Raoji Bazar, Juni Indore, Indore (M.P.) - 452007";

            helper.setText(body);

            String safeInst = (bill.getInstitutionName() != null && !bill.getInstitutionName().isBlank())
                    ? bill.getInstitutionName().trim().replaceAll("[\\\\/:*?\"<>|]+", "_").replaceAll("\\s+", "_")
                    : "Client";
            String safeBill = (bill.getBillNumber() != null ? bill.getBillNumber() : "invoice")
                    .trim().replaceAll("[\\\\/:*?\"<>|]+", "_").replaceAll("\\s+", "_");
            String pdfFilename = safeInst + "_" + safeBill + ".pdf";
            helper.addAttachment(pdfFilename, new ByteArrayResource(pdfBytes));

            mailSender.send(message);
            log.info("Successfully emailed Invoice #{} PDF to {}", bill.getBillNumber(), recipient.trim());
            return true;
        } catch (Exception ex) {
            log.error("Failed to send Invoice #{} email to {}: {}", bill.getBillNumber(), recipient, ex.getMessage());
            return false;
        }
    }
}
