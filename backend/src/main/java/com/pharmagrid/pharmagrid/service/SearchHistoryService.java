
package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.entity.SearchHistory;
import com.pharmagrid.pharmagrid.entity.User;
import com.pharmagrid.pharmagrid.repository.SearchHistoryRepository;
import com.pharmagrid.pharmagrid.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SearchHistoryService {

    private final SearchHistoryRepository historyRepository;
    private final UserRepository userRepository;

    public SearchHistoryService(
            SearchHistoryRepository historyRepository,
            UserRepository userRepository) {
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SearchHistory saveSearch(
            Long userId,
            String searchQuery,
            Double latitude,
            Double longitude) {

        if (searchQuery == null || searchQuery.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search query is required");
        }

        if (searchQuery.length() > 150) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search query must be under 151 characters");
        }

        if ((latitude == null) != (longitude == null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Latitude and longitude must be provided together");
        }

        if (latitude != null &&
                (latitude < -90 || latitude > 90 ||
                 longitude < -180 || longitude > 180)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid coordinates");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        SearchHistory history = new SearchHistory();
        history.setUser(user);
        history.setSearchQuery(searchQuery.trim());
        history.setLatitude(latitude);
        history.setLongitude(longitude);
        history.setSearchedAt(LocalDateTime.now());

        return historyRepository.save(history);
    }

    @Transactional(readOnly = true)
    public List<SearchHistory> getUserHistory(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return historyRepository
                .findByUserIdOrderBySearchedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<SearchHistory> getRecentHistory(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return historyRepository
                .findTop10ByUserIdOrderBySearchedAtDesc(userId);
    }

    @Transactional
    public void clearUserHistory(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        historyRepository.deleteByUserId(userId);
    }
}
