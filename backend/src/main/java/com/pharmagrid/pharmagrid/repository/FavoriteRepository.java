package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository
        extends JpaRepository<Favorite, Long> {

    List<Favorite> findByUser_Id(Long userId);

    boolean existsByUser_IdAndMedicine_Id(
            Long userId, Long medicineId);

    Optional<Favorite> findByUser_IdAndMedicine_Id(
            Long userId, Long medicineId);
}