package com.pharmagrid.pharmagrid.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

/**
 * Calls Groq (OpenAI-compatible) or Google Gemini APIs with grounded RAG context.
 */
@Service
public class RagLlmClient {

    public record ChatTurn(String role, String content) {}

    private static final Logger log = LoggerFactory.getLogger(RagLlmClient.class);
    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final String GEMINI_AI_STUDIO_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";
    private static final String VERTEX_EXPRESS_BASE = "https://aiplatform.googleapis.com/v1/publishers/google/models/";

    private final String groqApiKey;
    private final String groqModel;
    private final String geminiApiKey;
    private final String geminiModel;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public RagLlmClient(
            @Value("${groq.api-key:}") String groqApiKey,
            @Value("${groq.model:llama-3.3-70b-versatile}") String groqModel,
            @Value("${gemini.api-key:}") String geminiApiKey,
            @Value("${gemini.model:gemini-2.5-flash}") String geminiModel,
            ObjectMapper objectMapper) {
        this.groqApiKey = groqApiKey != null ? groqApiKey.trim() : "";
        this.groqModel = groqModel != null ? groqModel.trim() : "llama-3.3-70b-versatile";
        this.geminiApiKey = geminiApiKey != null ? geminiApiKey.trim() : "";
        this.geminiModel = geminiModel != null ? geminiModel.trim() : "gemini-2.5-flash";
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public boolean hasAnyProvider() {
        return !groqApiKey.isEmpty() || !geminiApiKey.isEmpty();
    }

    /**
     * Generates a grounded response using Groq first, falling back to Gemini if needed.
     * Returns Optional.empty() when neither provider is configured or both fail.
     */
    public Optional<String> generate(String systemPrompt, List<ChatTurn> history, String userMessage) {
        if (!groqApiKey.isEmpty()) {
            Optional<String> groqReply = callGroq(systemPrompt, history, userMessage);
            if (groqReply.isPresent()) {
                return groqReply;
            }
        }

        if (!geminiApiKey.isEmpty()) {
            Optional<String> geminiReply = callGemini(systemPrompt, history, userMessage);
            if (geminiReply.isPresent()) {
                return geminiReply;
            }
        }

        return Optional.empty();
    }

    private Optional<String> callGroq(String systemPrompt, List<ChatTurn> history, String userMessage) {
        try {
            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemPrompt));

            if (history != null) {
                for (ChatTurn turn : history) {
                    String mappedRole = "user".equalsIgnoreCase(turn.role()) ? "user" : "assistant";
                    if (turn.content() != null && !turn.content().isBlank()) {
                        messages.add(Map.of("role", mappedRole, "content", turn.content()));
                    }
                }
            }
            messages.add(Map.of("role", "user", "content", userMessage));

            Map<String, Object> body = Map.of(
                    "model", groqModel,
                    "messages", messages,
                    "temperature", 0.3,
                    "max_tokens", 600
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_URL))
                    .timeout(Duration.ofSeconds(20))
                    .header("Authorization", "Bearer " + groqApiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                String content = root.path("choices").path(0).path("message").path("content").asText("").trim();
                if (!content.isEmpty()) {
                    return Optional.of(content);
                }
            } else {
                log.warn("Groq API returned HTTP {}: {}", response.statusCode(), response.body());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (Exception e) {
            log.warn("Groq API call failed: {}", e.getMessage());
        }
        return Optional.empty();
    }

    private Optional<String> callGemini(String systemPrompt, List<ChatTurn> history, String userMessage) {
        try {
            List<Map<String, Object>> contents = new ArrayList<>();
            if (history != null) {
                for (ChatTurn turn : history) {
                    String mappedRole = "user".equalsIgnoreCase(turn.role()) ? "user" : "model";
                    if (turn.content() != null && !turn.content().isBlank()) {
                        contents.add(Map.of(
                                "role", mappedRole,
                                "parts", List.of(Map.of("text", turn.content()))
                        ));
                    }
                }
            }
            contents.add(Map.of(
                    "role", "user",
                    "parts", List.of(Map.of("text", userMessage))
            ));

            Map<String, Object> body = Map.of(
                    "systemInstruction", Map.of(
                            "parts", List.of(Map.of("text", systemPrompt))
                    ),
                    "contents", contents,
                    "generationConfig", Map.of(
                            "temperature", 0.3,
                            "maxOutputTokens", 600
                    )
            );

            String baseUrl = geminiApiKey.startsWith("AQ.") ? VERTEX_EXPRESS_BASE : GEMINI_AI_STUDIO_BASE;
            String url = baseUrl + geminiModel + ":generateContent?key=" + geminiApiKey;
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(20))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                String content = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("").trim();
                if (!content.isEmpty()) {
                    return Optional.of(content);
                }
            } else {
                log.warn("Gemini API returned HTTP {}: {}", response.statusCode(), response.body());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (Exception e) {
            log.warn("Gemini API call failed: {}", e.getMessage());
        }
        return Optional.empty();
    }
}
