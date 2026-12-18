package com.aadhunik.service;

import com.aadhunik.model.Bill;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
public class CdrExportService {

    private final FileStorageService storageService;

    public String generateCdrVectorFile(Bill bill) throws Exception {
        StringBuilder eps = new StringBuilder();
        eps.append("%!PS-Adobe-3.0 EPSF-3.0\n");
        eps.append("%%Creator: Aadhunik Water Care Services CorelDRAW 12 Pipeline\n");
        eps.append("%%Title: ").append(bill.getBillNumber()).append("\n");
        eps.append("%%BoundingBox: 0 0 595 842\n");
        eps.append("%%Pages: 1\n");
        eps.append("%%EndComments\n\n");
        eps.append("/Helvetica-Bold findfont 16 scalefont setfont\n");
        eps.append("297 800 moveto (AADHUNIK WATER CARE SERVICES) dup stringwidth pop 2 div neg 0 rmoveto show\n");
        eps.append("/Helvetica findfont 9 scalefont setfont\n");
        eps.append("297 785 moveto (83/2, Raoji Bazar, Juni Indore, INDORE (M.P) - 452007) dup stringwidth pop 2 div neg 0 rmoveto show\n");
        eps.append("50 760 moveto (Bill No: ").append(bill.getBillNumber()).append(" | Date: ").append(bill.getBillDate()).append(") show\n");
        eps.append("50 740 moveto (Institution: ").append(bill.getInstitutionName()).append(") show\n");
        eps.append("50 720 moveto (Sub Total: Rs. ").append(bill.getSubTotal()).append(" | Grand Total: Rs. ").append(bill.getGrandTotal()).append(") show\n");
        eps.append("50 700 moveto (In Words: ").append(bill.getAmountInWords()).append(") show\n");
        eps.append("50 660 moveto (Bill Source: ").append(bill.getBillSourceType()).append(") show\n");
        eps.append("showpage\n%%EOF");

        String filename = "bill_" + bill.getBillNumber().replace("/", "_").replace(" ", "") + ".cdr";
        return storageService.saveFile(filename, eps.toString().getBytes(StandardCharsets.UTF_8));
    }
}
