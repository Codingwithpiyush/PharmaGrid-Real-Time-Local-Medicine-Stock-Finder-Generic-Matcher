
package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InventoryRepository
        extends JpaRepository<Inventory, Long> {

    List<Inventory> findByPharmacy_Id(Long pharmacyId);

    List<Inventory> findByMedicine_Id(Long medicineId);

    List<Inventory> findByMedicine_IdAndQuantityGreaterThan(
            Long medicineId, Integer quantity);

    Optional<Inventory> findByPharmacy_IdAndMedicine_Id(
            Long pharmacyId, Long medicineId);

    boolean existsByPharmacy_IdAndMedicine_Id(
            Long pharmacyId, Long medicineId);
}
