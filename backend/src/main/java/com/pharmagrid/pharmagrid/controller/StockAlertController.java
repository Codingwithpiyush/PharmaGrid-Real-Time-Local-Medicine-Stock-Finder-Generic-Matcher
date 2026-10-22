package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.entity.StockAlert;
import com.pharmagrid.pharmagrid.entity.User;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.repository.StockAlertRepository;
import com.pharmagrid.pharmagrid.repository.UserRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock-alerts")
@CrossOrigin(origins = "http://localhost:5173")
public class StockAlertController {

    private final StockAlertRepository alertRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    public StockAlertController(
            StockAlertRepository alertRepository,
            UserRepository userRepository,
            MedicineRepository medicineRepository) {
        this.alertRepository = alertRepository;
        this.userRepository = userRepository;
        this.medicineRepository = medicineRepository;
    }

    @PostMapping
    public StockAlert create(@RequestBody Map<String, Long> body) {
        Long userId = body.get("userId");
        Long medicineId = body.get("medicineId");

        if (userId == null || medicineId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "userId and medicineId are required");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found"));

        StockAlert alert = new StockAlert();
        alert.setUser(user);
        alert.setMedicine(medicine);
        alert.setActive(true);
        alert.setNotified(false);

        return alertRepository.save(alert);
    }

    @GetMapping("/user/{userId}")
    public List<StockAlert> getByUser(@PathVariable Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return alertRepository.findAll().stream()
                .filter(a -> a.getUser() != null)
                .filter(a -> a.getUser().getId().equals(userId))
                .toList();
    }

    @PatchMapping("/{alertId}/deactivate")
    public StockAlert deactivate(@PathVariable Long alertId) {
        StockAlert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Alert not found"));

        alert.setActive(false);
        return alertRepository.save(alert);
    }
}