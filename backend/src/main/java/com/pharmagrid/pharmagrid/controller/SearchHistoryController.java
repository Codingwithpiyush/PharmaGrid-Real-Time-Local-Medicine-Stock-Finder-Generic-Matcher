
package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.entity.SearchHistory;
import com.pharmagrid.pharmagrid.service.SearchHistoryService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search-history")
@CrossOrigin(origins = "http://localhost:5173")
public class SearchHistoryController {

    private final SearchHistoryService historyService;

    public SearchHistoryController(SearchHistoryService historyService) {
        this.historyService = historyService;
    }

    public record SearchRequest(
            Long userId,
            String searchQuery,
            Double latitude,
            Double longitude) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SearchHistory saveSearch(
            @RequestBody SearchRequest request) {

        return historyService.saveSearch(
                request.userId(),
                request.searchQuery(),
                request.latitude(),
                request.longitude());
    }

    @GetMapping("/user/{userId}")
    public List<SearchHistory> getHistory(
            @PathVariable Long userId) {
        return historyService.getUserHistory(userId);
    }

    @GetMapping("/user/{userId}/recent")
    public List<SearchHistory> getRecentHistory(
            @PathVariable Long userId) {
        return historyService.getRecentHistory(userId);
    }

    @DeleteMapping("/user/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearHistory(@PathVariable Long userId) {
        historyService.clearUserHistory(userId);
    }
}
