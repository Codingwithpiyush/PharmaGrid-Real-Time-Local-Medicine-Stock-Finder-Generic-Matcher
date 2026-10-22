package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/generic-medicines")
@CrossOrigin(origins = "http://localhost:5173")
public class GenericMedicineController {

    private final MedicineRepository medicineRepository;

    public GenericMedicineController(MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    @GetMapping("/match/{medicineId}")
    public List<Map<String, Object>> findMatches(
            @PathVariable Long medicineId) {

        var selected = medicineRepository.findById(medicineId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Medicine not found"));

        String ingredient = selected.getActiveIngredient();

        if (ingredient == null || ingredient.isBlank()) {
            return List.of();
        }

        return medicineRepository.findAll().stream()
                .filter(m -> !m.getId().equals(medicineId))
                .filter(m -> m.getActiveIngredient() != null)
                .filter(m -> m.getActiveIngredient()
                        .trim().equalsIgnoreCase(ingredient.trim()))
                .map(m -> Map.<String, Object>of(
                        "medicineId", m.getId(),
                        "medicineName", m.getName(),
                        "activeIngredient", m.getActiveIngredient()))
                .toList();
    }
}