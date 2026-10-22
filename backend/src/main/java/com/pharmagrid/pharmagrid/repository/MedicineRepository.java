
package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    List<Medicine> findByNameContainingIgnoreCase(String name);

    List<Medicine> findByActiveIngredientContainingIgnoreCase(
            String activeIngredient
    );

    List<Medicine> findByBrandNameContainingIgnoreCase(String brandName);

    List<Medicine> findByStrengthIgnoreCase(String strength);

    List<Medicine> findByDosageFormIgnoreCase(String dosageForm);

    @org.springframework.data.jpa.repository.Query("""
        SELECT m FROM Medicine m
        WHERE LOWER(m.name) LIKE LOWER(CONCAT('%', :query, '%'))
           OR (m.brandName IS NOT NULL AND LOWER(m.brandName) LIKE LOWER(CONCAT('%', :query, '%')))
           OR (m.activeIngredient IS NOT NULL AND LOWER(m.activeIngredient) LIKE LOWER(CONCAT('%', :query, '%')))
           OR (m.strength IS NOT NULL AND LOWER(m.strength) LIKE LOWER(CONCAT('%', :query, '%')))
           OR (m.dosageForm IS NOT NULL AND LOWER(m.dosageForm) LIKE LOWER(CONCAT('%', :query, '%')))
           OR (m.manufacturer IS NOT NULL AND LOWER(m.manufacturer) LIKE LOWER(CONCAT('%', :query, '%')))
    """)
    List<Medicine> searchAcrossFields(@org.springframework.data.repository.query.Param("query") String query);
}

