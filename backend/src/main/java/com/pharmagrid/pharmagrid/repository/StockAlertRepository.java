
package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.StockAlert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockAlertRepository
        extends JpaRepository<StockAlert, Long> {

    List<StockAlert> findByUserId(Long userId);

    List<StockAlert> findByUserIdAndActiveTrue(Long userId);

    List<StockAlert> findByMedicineIdAndActiveTrue(Long medicineId);

    List<StockAlert> findByMedicineIdAndNotifiedFalseAndActiveTrue(
            Long medicineId
    );

    List<StockAlert> findByPharmacyIdAndActiveTrue(Long pharmacyId);
}
