package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GenericMedicineRepository
        extends JpaRepository<Medicine, Long> {

    List<Medicine> findByActiveIngredientIgnoreCase(
            String activeIngredient);
}
