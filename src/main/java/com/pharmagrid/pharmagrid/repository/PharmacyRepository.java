package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.Pharmacy;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PharmacyRepository extends JpaRepository<Pharmacy,Long> {
}
