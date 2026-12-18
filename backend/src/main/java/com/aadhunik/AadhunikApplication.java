package com.aadhunik;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AadhunikApplication {
    public static void main(String[] args) {
        SpringApplication.run(AadhunikApplication.class, args);
    }
}
