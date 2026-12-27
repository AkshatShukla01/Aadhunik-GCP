package com.aadhunik.service;

import com.aadhunik.model.Bill;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey;

    @Value("${app.owner.email:admin@aadhunikwater.in}")
    private String fromEmail;

    @Value("${app.owner.reply-to-email:aadhunikwater@gmail.com}")
    private String replyToEmail;

    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");

    public boolean isValidEmail(String email) {
        return email != null && !email.isBlank() && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    /**
     * Sends automated invoice email with generated PDF attached via Brevo HTTP API (port 443).
     * Strictly sends ONLY if clientEmail is present and valid.
     * Returns true if sent successfully, false if skipped or failed (so frontend can fall back to local PDF download).
     */
    public boolean sendInvoicePdfEmail(Bill bill, byte[] pdfBytes) {
        String recipient = bill.getClientEmail();
        if (!isValidEmail(recipient)) {
            log.info("Skipping email dispatch for Bill #{} — client did not provide a valid email address.", bill.getBillNumber());
            return false;
        }

        if (brevoApiKey == null || brevoApiKey.isBlank()) {
            log.error("BREVO_API_KEY is not configured; cannot send Invoice #{} email to {}", bill.getBillNumber(), recipient.trim());
            return false;
        }

        try {
            String safeInst = (bill.getInstitutionName() != null && !bill.getInstitutionName().isBlank())
                    ? bill.getInstitutionName().trim().replaceAll("[\\\\/:*?\"<>|]+", "_").replaceAll("\\s+", "_")
                    : "Client";
            String safeBill = (bill.getBillNumber() != null ? bill.getBillNumber() : "invoice")
                    .trim().replaceAll("[\\\\/:*?\"<>|]+", "_").replaceAll("\\s+", "_");
            String pdfFilename = safeInst + "_" + safeBill + ".pdf";

            String textContent = "Dear " + bill.getInstitutionName() + ",\n\n"
                    + "Thank you for choosing Aadhunik Water Care Services for your water tank sanitation & purification.\n\n"
                    + "Please find attached your official Invoice Cum Payment Receipt (Bill No: " + bill.getBillNumber() + ", Date: " + bill.getBillDate() + ").\n"
                    + "Total Payable Amount: Rs. " + String.format("%.2f", bill.getGrandTotal()) + " (" + bill.getAmountInWords() + ")\n\n"
                    + "For any queries, contact us at +91 99930 96959.\n\n"
                    + "Warm Regards,\n"
                    + "Aadhunik Water Care Services\n"
                    + "83/2, Raoji Bazar, Juni Indore, Indore (M.P.) - 452007";

            String base64Pdf = Base64.getEncoder().encodeToString(pdfBytes);

            Map<String, Object> payload = Map.of(
                    "sender", Map.of(
                            "name", "Aadhunik Water Care Services",
                            "email", fromEmail
                    ),
                    "replyTo", Map.of(
                            "name", "Aadhunik Water Care Services",
                            "email", replyToEmail
                    ),
                    "to", List.of(Map.of(
                            "email", recipient.trim()
                    )),
                    "subject", "Invoice #" + bill.getBillNumber() + " - Aadhunik Water Care Services",
                    "textContent", textContent,
                    "attachment", List.of(Map.of(
                            "name", pdfFilename,
                            "content", base64Pdf
                    ))
            );

            String jsonBody = objectMapper.writeValueAsString(payload);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BREVO_API_URL))
                    .timeout(Duration.ofSeconds(15))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey.trim())
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("Successfully emailed Invoice #{} PDF to {} via Brevo.", bill.getBillNumber(), recipient.trim());
                return true;
            } else {
                log.error("Failed to send Invoice #{} email to {}. Brevo status: {}, body: {}",
                        bill.getBillNumber(), recipient.trim(), response.statusCode(), response.body());
                return false;
            }
        } catch (Exception ex) {
            log.error("Failed to send Invoice #{} email to {}: {}", bill.getBillNumber(), recipient, ex.getMessage());
            return false;
        }
    }
}