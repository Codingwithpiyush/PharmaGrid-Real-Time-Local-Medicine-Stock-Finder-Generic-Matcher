package com.pharmagrid.pharmagrid.dto;

public record MedicineSearchResult(
        Long id,
        String name,
        String brandName,
        String activeIngredient,
        String strength,
        String dosageForm,
        String manufacturer,
        String category,
        boolean prescriptionRequired,
        int availablePharmaciesCount,
        Double standardPrice,
        String packaging
) {}
