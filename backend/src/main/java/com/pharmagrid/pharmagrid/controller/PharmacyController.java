
package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.entity.Pharmacy;
import com.pharmagrid.pharmagrid.service.PharmacyService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pharmacies")
@CrossOrigin(origins = "http://localhost:5173")
public class PharmacyController {

    private final PharmacyService pharmacyService;

    public PharmacyController(PharmacyService pharmacyService) {
        this.pharmacyService = pharmacyService;
    }

    @GetMapping
    public List<Pharmacy> getAllPharmacies() {
        return pharmacyService.getAllActivePharmacies();
    }

    @GetMapping("/{id}")
    public Pharmacy getPharmacyById(@PathVariable Long id) {
        return pharmacyService.getPharmacyById(id);
    }

    @GetMapping("/city")
    public List<Pharmacy> getByCity(@RequestParam String city) {
        return pharmacyService.getPharmaciesByCity(city);
    }

    @PostMapping
    public Pharmacy addPharmacy(@RequestBody Pharmacy pharmacy) {
        return pharmacyService.addPharmacy(pharmacy);
    }
}

