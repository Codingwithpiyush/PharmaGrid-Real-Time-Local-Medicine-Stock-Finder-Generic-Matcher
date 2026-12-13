package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class GenericMedicineService {

    private final MedicineRepository medicineRepository;

    public GenericMedicineService(
            MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    @Transactional(readOnly = true)
    public List<Medicine> findMatches(Long medicineId) {
        Medicine selected = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found"));

        String ingredient = selected.getActiveIngredient();

        if (ingredient == null || ingredient.isBlank()) {
            return List.of();
        }

        return medicineRepository.findAll().stream()
                .filter(m -> !m.getId().equals(medicineId))
                .filter(m -> m.getActiveIngredient() != null)
                .filter(m -> m.getActiveIngredient()
                        .trim().equalsIgnoreCase(ingredient.trim()))
                .toList();
    }
}
