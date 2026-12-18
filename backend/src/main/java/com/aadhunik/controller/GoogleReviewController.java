package com.aadhunik.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class GoogleReviewController {

    @Value("${google.gbp.client-id}")
    private String clientId;

    @Value("${google.gbp.client-secret}")
    private String clientSecret;

    @Value("${google.gbp.refresh-token}")
    private String refreshToken;

    @Value("${google.gbp.account-id}")
    private String accountId;

    @Value("${google.gbp.location-id}")
    private String locationId;

    private final RestClient restClient = RestClient.create();

    @GetMapping
    public ResponseEntity<?> getAllGoogleReviews() {
        try {
            String accessToken = fetchAccessToken();
            String url = String.format(
                    "https://mybusiness.googleapis.com/v4/accounts/%s/locations/%s/reviews?pageSize=50",
                    accountId, locationId
            );

            String response = restClient.get()
                    .uri(url)
                    .header("Authorization", "Bearer " + accessToken)
                    .retrieve()
                    .body(String.class);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(response);
        } catch (Exception ex) {
            return ResponseEntity.status(502)
                    .body(Map.of("error", "Unable to fetch Google reviews", "details", ex.getMessage()));
        }
    }

    @SuppressWarnings("unchecked")
    private String fetchAccessToken() {
        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);
        formData.add("refresh_token", refreshToken);
        formData.add("grant_type", "refresh_token");

        Map<String, Object> tokenResponse = restClient.post()
                .uri("https://oauth2.googleapis.com/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formData)
                .retrieve()
                .body(Map.class);

        if (tokenResponse == null || !tokenResponse.containsKey("access_token")) {
            throw new IllegalStateException("Google OAuth access_token missing in response.");
        }
        return String.valueOf(tokenResponse.get("access_token"));
    }
}