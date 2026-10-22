
package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.Pharmacy;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PharmacyRepository extends JpaRepository<Pharmacy, Long> {

    List<Pharmacy> findByActiveTrue();

    List<Pharmacy> findByCityIgnoreCase(String city);

    List<Pharmacy> findByPharmacyNameContainingIgnoreCase(
            String pharmacyName
    );

    List<Pharmacy> findByOwnerId(Long ownerId);
}

