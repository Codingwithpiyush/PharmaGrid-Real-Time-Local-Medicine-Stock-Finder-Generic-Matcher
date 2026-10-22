package com.pharmagrid.pharmagrid.dto;

public record NearbyMedicineResponse(
        Long medicineId,
        String medicineName,
        Long pharmacyId,
        String pharmacyName,
        String address,
        String phone,
        Integer quantity,
        Double price,
        boolean available,
        double distanceKm
){}
