package com.aadhunik.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private static final DateTimeFormatter IST_FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm:ss a 'IST'");

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        String istTime = ZonedDateTime.now(ZoneId.of("Asia/Kolkata")).format(IST_FORMAT);
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "message", "Aadhunik Water Care backend is running",
                "timestamp", istTime
        ));
    }
}