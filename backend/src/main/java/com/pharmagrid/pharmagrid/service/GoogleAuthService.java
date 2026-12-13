package com.pharmagrid.pharmagrid.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * Verifies Google OAuth access tokens against Google's official endpoints.
 */
@Service
public class GoogleAuthService {

    public record GoogleProfile(String email, String fullName) {}

    private static final String USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";
    private static final String TOKENINFO_URL = "https://oauth2.googleapis.com/tokeninfo?access_token=";

    private final String expectedClientId;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public GoogleAuthService(
            @Value("${app.google.client-id:}") String expectedClientId,
            ObjectMapper objectMapper) {
        this.expectedClientId = expectedClientId != null ? expectedClientId.trim() : "";
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public GoogleProfile verifyAccessToken(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new IllegalArgumentException("Google access token is required");
        }

        try {
            if (!expectedClientId.isEmpty()) {
                verifyAudience(accessToken);
            }

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(USERINFO_URL))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", "Bearer " + accessToken.trim())
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalArgumentException("Invalid or expired Google session. Please try again.");
            }

            JsonNode profile = objectMapper.readTree(response.body());
            String email = profile.path("email").asText("").trim().toLowerCase();
            boolean emailVerified = profile.path("email_verified").asBoolean(false);
            String fullName = profile.path("name").asText("").trim();

            if (email.isEmpty() || !emailVerified) {
                throw new IllegalArgumentException("Google account does not have a verified email address.");
            }
            if (fullName.isEmpty()) {
                fullName = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;
            }
            return new GoogleProfile(email, fullName);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Google authentication interrupted", e);
        } catch (IOException e) {
            throw new IllegalStateException("Unable to reach Google authentication service", e);
        }
    }

    private void verifyAudience(String accessToken) throws IOException, InterruptedException {
        HttpRequest tokenRequest = HttpRequest.newBuilder()
                .uri(URI.create(TOKENINFO_URL + java.net.URLEncoder.encode(accessToken.trim(), java.nio.charset.StandardCharsets.UTF_8)))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();

        HttpResponse<String> response = httpClient.send(tokenRequest, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalArgumentException("Invalid Google token.");
        }

        JsonNode info = objectMapper.readTree(response.body());
        String aud = info.path("aud").asText("");
        String azp = info.path("azp").asText("");
        if (!expectedClientId.equals(aud) && !expectedClientId.equals(azp)) {
            throw new IllegalArgumentException("Google token client ID mismatch.");
        }
    }
}
