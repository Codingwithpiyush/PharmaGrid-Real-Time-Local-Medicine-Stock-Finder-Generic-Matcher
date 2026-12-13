package com.pharmagrid.pharmagrid.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;

/**
 * Sends OTP verification SMS messages via the Twilio Programmable Messaging REST API.
 */
@Service
public class TwilioSmsService {

    private static final Logger log = LoggerFactory.getLogger(TwilioSmsService.class);
    private static final String TWILIO_API_BASE = "https://api.twilio.com/2010-04-01/Accounts/";

    private final String accountSid;
    private final String authToken;
    private final String fromNumber;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public TwilioSmsService(
            @Value("${twilio.account-sid:}") String accountSid,
            @Value("${twilio.auth-token:}") String authToken,
            @Value("${twilio.from-number:}") String fromNumber,
            ObjectMapper objectMapper) {
        this.accountSid = accountSid != null ? accountSid.trim() : "";
        this.authToken = authToken != null ? authToken.trim() : "";
        this.fromNumber = fromNumber != null ? fromNumber.trim() : "";
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public boolean isConfigured() {
        return !accountSid.isEmpty() && !authToken.isEmpty() && !fromNumber.isEmpty();
    }

    public void sendOtp(String toMobile, String otp) {
        if (accountSid.isEmpty() || authToken.isEmpty()) {
            throw new IllegalStateException(
                    "Twilio credentials are not configured. Set twilio.account-sid and twilio.auth-token.");
        }
        if (fromNumber.isEmpty()) {
            throw new IllegalStateException(
                    "Twilio phone number is missing. Set twilio.from-number in application-local.properties.");
        }

        String formattedTo = toMobile.startsWith("+") ? toMobile : "+91" + toMobile;
        String bodyText = "Your PharmaGrid verification code is: " + otp + ". Valid for 10 minutes.";

        String formBody = "To=" + encode(formattedTo)
                + "&From=" + encode(fromNumber)
                + "&Body=" + encode(bodyText);

        String credentials = Base64.getEncoder()
                .encodeToString((accountSid + ":" + authToken).getBytes(StandardCharsets.UTF_8));

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(TWILIO_API_BASE + accountSid + "/Messages.json"))
                .timeout(Duration.ofSeconds(15))
                .header("Authorization", "Basic " + credentials)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(formBody))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String errorMessage = extractTwilioError(response.body(), response.statusCode());
                log.error("Twilio SMS API rejected request to {}: {}", formattedTo, errorMessage);
                throw new IllegalStateException("Twilio SMS failed: " + errorMessage);
            }
            log.info("Twilio SMS accepted for {} (HTTP {}): {}", formattedTo, response.statusCode(),
                    extractSidAndStatus(response.body()));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("SMS delivery interrupted", e);
        } catch (IOException e) {
            throw new IllegalStateException("Unable to reach Twilio SMS service: " + e.getMessage(), e);
        }
    }

    private String extractSidAndStatus(String responseBody) {
        try {
            JsonNode node = objectMapper.readTree(responseBody);
            String sid = node.path("sid").asText("unknown");
            String status = node.path("status").asText("unknown");
            return "sid=" + sid + ", status=" + status;
        } catch (Exception ignored) {
            return "accepted";
        }
    }

    private String extractTwilioError(String responseBody, int statusCode) {
        try {
            JsonNode node = objectMapper.readTree(responseBody);
            if (node.hasNonNull("message")) {
                return node.get("message").asText();
            }
        } catch (Exception ignored) {
        }
        return "HTTP " + statusCode;
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
