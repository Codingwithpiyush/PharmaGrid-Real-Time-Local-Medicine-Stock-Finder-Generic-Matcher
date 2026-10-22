
package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.dto.NearbyMedicineResponse;
import com.pharmagrid.pharmagrid.entity.Inventory;
import com.pharmagrid.pharmagrid.repository.InventoryRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class NearbyMedicineService {

    private final InventoryRepository inventoryRepository;

    public NearbyMedicineService(
            InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    public List<NearbyMedicineResponse> search(
            Long medicineId,
            double latitude,
            double longitude,
            double radiusKm) {

        if (latitude < -90 || latitude > 90
                || longitude < -180 || longitude > 180) {
            throw new IllegalArgumentException(
                    "Invalid latitude or longitude");
        }

        if (radiusKm <= 0 || radiusKm > 50) {
            throw new IllegalArgumentException(
                    "Radius must be between 0 and 50 km");
        }

        return inventoryRepository.findAll()
                .stream()
                .filter(i -> i.getMedicine() != null)
                .filter(i -> i.getPharmacy() != null)
                .filter(i -> i.getMedicine().getId() != null
                        && i.getMedicine().getId().equals(medicineId))
                .filter(i -> i.getQuantity() != null
                        && i.getQuantity() > 0)
                .filter(Inventory::isAvailable)
                .filter(i -> i.getPharmacy().isActive())
                .filter(i -> i.getPharmacy().getLatitude() != null
                        && i.getPharmacy().getLongitude() != null)
                .map(i -> toResponse(i, latitude, longitude))
                .filter(r -> r.distanceKm() <= radiusKm)
                .sorted(
                        Comparator.comparingDouble(
                                NearbyMedicineResponse::distanceKm)
                                .thenComparing(
                                        r -> r.price() == null
                                                ? Double.MAX_VALUE
                                                : r.price())
                )
                .toList();
    }

    private NearbyMedicineResponse toResponse(
            Inventory inventory,
            double userLat,
            double userLon) {

        var medicine = inventory.getMedicine();
        var pharmacy = inventory.getPharmacy();

        double distance = distanceKm(
                userLat,
                userLon,
                pharmacy.getLatitude(),
                pharmacy.getLongitude());

        return new NearbyMedicineResponse(
                medicine.getId(),
                medicine.getName(),
                pharmacy.getId(),
                pharmacy.getPharmacyName(),
                pharmacy.getAddress(),
                pharmacy.getPhoneNumber(),
                inventory.getQuantity(),
                inventory.getPrice(),
                inventory.isAvailable(),
                Math.round(distance * 100.0) / 100.0
        );
    }

    private double distanceKm(
            double lat1, double lon1,
            double lat2, double lon2) {

        double earthRadiusKm = 6371.0;

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.pow(Math.sin(dLon / 2), 2);

        return 2 * earthRadiusKm * Math.asin(
                Math.sqrt(Math.min(1.0, a)));
    }
}
