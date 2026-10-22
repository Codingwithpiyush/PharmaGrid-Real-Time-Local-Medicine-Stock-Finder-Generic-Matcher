package com.pharmagrid.pharmagrid.dto;

import java.util.List;

public record PrescriptionResponse(
        Long id,
        String fileName,
        String fileType,
        Long fileSize,
        String fileSizeFormatted,
        Integer pagesDetected,
        String status,
        String doctorName,
        String patientName,
        String uploadedAt,
        List<PrescriptionItemDto> items,
        String notes
) {
    public record PrescriptionItemDto(
            Long id,
            String medicineName,
            String activeIngredient,
            String dosage,
            String duration,
            int quantity,
            int confidenceScore,
            boolean genericSubstituteAvailable,
            String genericSubstituteName,
            String genericSavings,
            Double estimatedPrice,
            boolean inStockNearby
    ) {}
}
