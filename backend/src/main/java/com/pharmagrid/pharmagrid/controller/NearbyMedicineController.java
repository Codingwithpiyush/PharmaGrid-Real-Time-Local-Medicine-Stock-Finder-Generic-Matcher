package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.dto.NearbyMedicineResponse;
import com.pharmagrid.pharmagrid.service.NearbyMedicineService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@CrossOrigin(origins = "http://localhost:5173")
public class NearbyMedicineController {

    private final NearbyMedicineService nearbyMedicineService;

    public NearbyMedicineController(
            NearbyMedicineService nearbyMedicineService) {
        this.nearbyMedicineService = nearbyMedicineService;
    }

    @GetMapping("/{medicineId}/nearby")
    public List<NearbyMedicineResponse> nearby(
            @PathVariable Long medicineId,
            @RequestParam double latitude,
            @RequestParam double longitude,
            @RequestParam(defaultValue = "5") double radiusKm) {

        return nearbyMedicineService.search(
                medicineId, latitude, longitude, radiusKm);
    }
}
