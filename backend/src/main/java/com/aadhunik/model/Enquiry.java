package com.aadhunik.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "enquiries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Enquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String submissionToken;

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
    @Pattern(regexp = "^[A-Za-z\u0900-\u097F .'-]+$", message = "Name can only contain letters, spaces, dots, or hyphens")
    @Column(nullable = false)
    private String fullName;

    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^(\\+91[-\\s]?)?[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
    @Column(nullable = false)
    private String phone;

    @Email(message = "Enter a valid email address")
    private String email;

    @NotBlank(message = "Site address is required")
    @Size(min = 5, max = 300, message = "Address must be between 5 and 300 characters")
    @Column(columnDefinition = "TEXT")
    private String address;

    @NotBlank(message = "Property category is required")
    private String propertyCategory;

    @NotBlank(message = "Tank specifications are required")
    @Column(columnDefinition = "TEXT")
    private String tanksJson;

    @NotNull(message = "Total tanks count is required")
    @Min(value = 1, message = "At least 1 tank is required")
    @Max(value = 50, message = "Maximum 50 tanks allowed per request")
    @Column(nullable = false, columnDefinition = "integer default 1")
    private Integer totalTanks;

    private String preferredDate;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
