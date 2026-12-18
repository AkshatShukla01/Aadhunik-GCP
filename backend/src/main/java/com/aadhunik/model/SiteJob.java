package com.aadhunik.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "site_jobs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SiteJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Client or institution name is required")
    @Size(min = 2, max = 150, message = "Client name must be between 2 and 150 characters")
    @Column(nullable = false)
    private String clientName;

    @NotBlank(message = "Site address / area is required")
    @Size(min = 3, max = 300, message = "Address must be between 3 and 300 characters")
    @Column(columnDefinition = "TEXT")
    private String location;

    @Pattern(regexp = "^$|^(\\+91[-\\s]?)?[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
    private String phone;

    @Email(message = "Enter a valid email address")
    private String email;

    @Column(columnDefinition = "TEXT")
    private String tanksJson;

    @NotNull(message = "Total tanks count is required")
    @Min(value = 1, message = "At least 1 tank is required")
    @Max(value = 50, message = "Maximum 50 tanks allowed")
    @Column(nullable = false, columnDefinition = "integer default 1")
    private Integer totalTanks;

    @Column(nullable = false, columnDefinition = "integer default 0")
    private Integer completedTanks;

    @Column(nullable = false, columnDefinition = "integer default 0")
    private Integer completedToday;

    @Column(nullable = false)
    private String stage;

    private String scheduledDate;
    private LocalDateTime scheduledAt;
    private LocalDateTime completedAt;

    private String billSourceType;
    private String billNumberRef;

    private LocalDateTime updatedAt;
}
