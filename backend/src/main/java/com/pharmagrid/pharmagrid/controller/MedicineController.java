package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.dto.MedicineSearchResult;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.service.MedicineService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class MedicineController {

    private final MedicineService medicineService;

    public MedicineController(MedicineService medicineService) {
        this.medicineService = medicineService;
    }

    @GetMapping
    public List<Medicine> getAllMedicines() {
        return medicineService.getAllMedicines();
    }

    @GetMapping("/{id}")
    public Medicine getMedicineById(@PathVariable Long id) {
        return medicineService.getMedicineById(id);
    }

    @GetMapping("/search")
    public List<MedicineSearchResult> search(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String dosageForm,
            @RequestParam(required = false) String category) {
        String searchQuery = (query != null && !query.isBlank()) ? query : name;
        return medicineService.search(searchQuery, dosageForm, category);
    }

    @GetMapping("/generic")
    public List<Medicine> searchByGeneric(
            @RequestParam String ingredient) {
        return medicineService.searchByGenericName(ingredient);
    }

    @GetMapping("/category-counts")
    public java.util.Map<String, Long> getCategoryCounts() {
        return medicineService.getCategoryCounts();
    }

    @PostMapping
    public Medicine addMedicine(@RequestBody Medicine medicine) {
        return medicineService.addMedicine(medicine);
    }
}
