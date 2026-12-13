package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.repository.UserRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import com.pharmagrid.pharmagrid.repository.PharmacyRepository;
import com.pharmagrid.pharmagrid.repository.InventoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final PharmacyRepository pharmacyRepository;
    private final InventoryRepository inventoryRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            MedicineRepository medicineRepository,
            PharmacyRepository pharmacyRepository,
            InventoryRepository inventoryRepository) {
        this.userRepository = userRepository;
        this.medicineRepository = medicineRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Long> getStats() {
        return Map.of(
                "totalUsers", userRepository.count(),
                "totalMedicines", medicineRepository.count(),
                "totalPharmacies", pharmacyRepository.count(),
                "totalInventoryRecords", inventoryRepository.count()
        );
    }
}