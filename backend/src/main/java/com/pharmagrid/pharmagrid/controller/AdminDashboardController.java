package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.repository.UserRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import com.pharmagrid.pharmagrid.repository.PharmacyRepository;
import com.pharmagrid.pharmagrid.repository.InventoryRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminDashboardController {

    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final PharmacyRepository pharmacyRepository;
    private final InventoryRepository inventoryRepository;

    public AdminDashboardController(
            UserRepository userRepository,
            MedicineRepository medicineRepository,
            PharmacyRepository pharmacyRepository,
            InventoryRepository inventoryRepository) {
        this.userRepository = userRepository;
        this.medicineRepository = medicineRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @GetMapping("/stats")
    public Map<String, Long> getStats() {
        long totalUsers = userRepository.count();
        long totalMedicines = medicineRepository.count();
        long totalPharmacies = pharmacyRepository.count();
        long totalInventoryRecords = inventoryRepository.count();

        return Map.of(
                "totalUsers", totalUsers,
                "totalMedicines", totalMedicines,
                "totalPharmacies", totalPharmacies,
                "totalInventoryRecords", totalInventoryRecords
        );
    }
}