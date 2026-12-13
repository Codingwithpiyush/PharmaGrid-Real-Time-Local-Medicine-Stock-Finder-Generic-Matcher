package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.dto.MedicineSearchResult;
import com.pharmagrid.pharmagrid.entity.Inventory;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.repository.InventoryRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final InventoryRepository inventoryRepository;

    public MedicineService(
            MedicineRepository medicineRepository,
            InventoryRepository inventoryRepository) {
        this.medicineRepository = medicineRepository;
        this.inventoryRepository = inventoryRepository;
    }

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public Medicine getMedicineById(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medicine not found: " + id));
    }

    public List<Medicine> searchByName(String name) {
        return medicineRepository.findByNameContainingIgnoreCase(name);
    }

    public List<Medicine> searchByGenericName(String ingredient) {
        return medicineRepository
                .findByActiveIngredientContainingIgnoreCase(ingredient);
    }

    public List<MedicineSearchResult> search(String query, String dosageForm, String category) {
        List<Medicine> matches;
        if (query == null || query.trim().isBlank()) {
            matches = medicineRepository.findAll();
        } else {
            matches = medicineRepository.searchAcrossFields(query.trim());
        }

        return matches.stream()
                .filter(m -> {
                    if (dosageForm != null && !dosageForm.trim().isBlank() && !"all".equalsIgnoreCase(dosageForm.trim())) {
                        return m.getDosageForm() != null && m.getDosageForm().equalsIgnoreCase(dosageForm.trim());
                    }
                    return true;
                })
                .filter(m -> {
                    if (category != null && !category.trim().isBlank()) {
                        return m.getCategory() != null && m.getCategory().equalsIgnoreCase(category.trim());
                    }
                    return true;
                })
                .map(this::enrichWithInventory)
                .toList();
    }

    private MedicineSearchResult enrichWithInventory(Medicine m) {
        List<Inventory> stock = inventoryRepository.findByMedicine_Id(m.getId());
        long availablePharmacies = stock.stream()
                .filter(Inventory::isAvailable)
                .filter(inv -> inv.getQuantity() != null && inv.getQuantity() > 0)
                .count();

        Double minPrice = stock.stream()
                .map(Inventory::getPrice)
                .filter(Objects::nonNull)
                .min(Double::compareTo)
                .orElse(null);

        String packaging = "strip of 10";
        if (m.getDosageForm() != null) {
            String form = m.getDosageForm().toLowerCase();
            if (form.contains("tablet") || form.contains("capsule")) {
                packaging = "strip of 15";
            } else if (form.contains("syrup")) {
                packaging = "bottle of 100ml";
            } else if (form.contains("drop")) {
                packaging = "bottle of 15ml";
            } else if (form.contains("ointment") || form.contains("gel")) {
                packaging = "tube of 30g";
            }
        }

        return new MedicineSearchResult(
                m.getId(),
                m.getName(),
                m.getBrandName(),
                m.getActiveIngredient(),
                m.getStrength(),
                m.getDosageForm(),
                m.getManufacturer(),
                m.getCategory(),
                m.isPrescriptionRequired(),
                (int) availablePharmacies,
                minPrice,
                packaging
        );
    }

    public Medicine addMedicine(Medicine medicine) {
        return medicineRepository.save(medicine);
    }

    public java.util.Map<String, Long> getCategoryCounts() {
        java.util.Map<String, Long> counts = new java.util.LinkedHashMap<>();
        for (Medicine m : medicineRepository.findAll()) {
            String cat = (m.getCategory() == null || m.getCategory().isBlank()) ? "Other" : m.getCategory().trim();
            counts.merge(cat, 1L, Long::sum);
        }
        return counts;
    }
}
