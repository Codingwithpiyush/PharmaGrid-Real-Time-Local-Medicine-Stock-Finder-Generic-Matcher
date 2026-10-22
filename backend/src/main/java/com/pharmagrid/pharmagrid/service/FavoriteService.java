package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.entity.Favorite;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.entity.User;
import com.pharmagrid.pharmagrid.repository.FavoriteRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import com.pharmagrid.pharmagrid.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    public FavoriteService(
            FavoriteRepository favoriteRepository,
            UserRepository userRepository,
            MedicineRepository medicineRepository) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
        this.medicineRepository = medicineRepository;
    }

    @Transactional
    public Favorite add(Long userId, Long medicineId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found"));

        if (favoriteRepository.existsByUser_IdAndMedicine_Id(
                userId, medicineId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Already in favorites");
        }

        Favorite favorite = new Favorite();
        favorite.setUser(user);
        favorite.setMedicine(medicine);

        return favoriteRepository.save(favorite);
    }

    @Transactional(readOnly = true)
    public List<Favorite> getByUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }
        return favoriteRepository.findByUser_Id(userId);
    }

    @Transactional
    public void remove(Long favoriteId) {
        Favorite favorite = favoriteRepository.findById(favoriteId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Favorite not found"));

        favoriteRepository.delete(favorite);
    }
}