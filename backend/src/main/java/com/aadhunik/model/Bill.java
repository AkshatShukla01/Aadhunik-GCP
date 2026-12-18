package com.aadhunik.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bills")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String billNumber;

    @Column(nullable = false)
    private String billDate;

    private String workOrderNumber;

    @Column(nullable = false)
    private String institutionName;

    @Column(columnDefinition = "TEXT")
    private String institutionAddress;

    private String clientMobile;
    private String clientEmail;

    @Column(columnDefinition = "TEXT")
    private String jobDetail;

    @Column(nullable = false, columnDefinition = "float8 default 0")
    private Double subTotal;

    private Boolean gstEnabled;
    private Double cgstPercent;
    private Double cgstAmount;
    private Double sgstPercent;
    private Double sgstAmount;
    private Double igstPercent;
    private Double igstAmount;

    @Column(nullable = false, columnDefinition = "float8 default 0")
    private Double grandTotal;

    @Column(columnDefinition = "TEXT")
    private String amountInWords;

    @Column(nullable = false)
    private String language;

    @Column(nullable = false, columnDefinition = "varchar(50) default 'SYSTEM_GENERATED'")
    private String billSourceType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BillStatus status;

    @Column(columnDefinition = "TEXT")
    private String columnsJson;

    @Column(columnDefinition = "TEXT")
    private String lineItemsJson;

    @Column(columnDefinition = "TEXT")
    private String bankDetailsJson;

    private String paymentBankBranch;
    private String chequeNo;

    private String cdrStoragePath;
    private String pdfStoragePath;

    @Column(nullable = false)
    private LocalDateTime createdAt;
    private LocalDateTime approvedAt;
    private LocalDateTime purgeDueDate;
}
