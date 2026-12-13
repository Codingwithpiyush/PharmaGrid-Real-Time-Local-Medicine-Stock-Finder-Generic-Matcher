package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.service.ChatAssistantService;
import com.pharmagrid.pharmagrid.service.RagLlmClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"})
public class ChatController {

    private final ChatAssistantService chatAssistantService;

    public ChatController(ChatAssistantService chatAssistantService) {
        this.chatAssistantService = chatAssistantService;
    }

    @PostMapping("/ask")
    public ResponseEntity<ChatAssistantService.ChatResponse> ask(@RequestBody Map<String, Object> request) {
        String message = request.get("message") != null ? request.get("message").toString() : "";
        Double latitude = parseDoubleOrNull(request.get("latitude"));
        Double longitude = parseDoubleOrNull(request.get("longitude"));
        List<RagLlmClient.ChatTurn> history = parseHistory(request.get("history"));

        return ResponseEntity.ok(chatAssistantService.answer(message, latitude, longitude, history));
    }

    private List<RagLlmClient.ChatTurn> parseHistory(Object rawHistory) {
        List<RagLlmClient.ChatTurn> turns = new ArrayList<>();
        if (!(rawHistory instanceof List<?> list)) {
            return turns;
        }
        int start = Math.max(0, list.size() - 6);
        for (int i = start; i < list.size(); i++) {
            Object item = list.get(i);
            if (item instanceof Map<?, ?> map) {
                Object roleObj = map.get("role");
                Object contentObj = map.get("content");
                if (roleObj != null && contentObj != null) {
                    turns.add(new RagLlmClient.ChatTurn(roleObj.toString(), contentObj.toString()));
                }
            }
        }
        return turns;
    }

    private Double parseDoubleOrNull(Object value) {
        if (value == null) return null;
        try {
            return Double.parseDouble(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
