
package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.entity.Favorite;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.entity.User;
import com.pharmagrid.pharmagrid.repository.FavoriteRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import com.pharmagrid.pharmagrid.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@CrossOrigin(origins = "http://localhost:5173")
public class FavoriteController {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    public FavoriteController(
            FavoriteRepository favoriteRepository,
            UserRepository userRepository,
            MedicineRepository medicineRepository) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
        this.medicineRepository = medicineRepository;
    }

    @PostMapping
    public Favorite addFavorite(@RequestBody Map<String, Long> request) {
        Long userId = request.get("userId");
        Long medicineId = request.get("medicineId");

        if (userId == null || medicineId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "userId and medicineId are required");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found"));

        boolean exists = favoriteRepository.findAll().stream()
                .anyMatch(f ->
                        f.getUser().getId().equals(userId)
                        && f.getMedicine().getId().equals(medicineId));

        if (exists) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Already in favorites");
        }

        Favorite favorite = new Favorite();
        favorite.setUser(user);
        favorite.setMedicine(medicine);

        return favoriteRepository.save(favorite);
    }

    @GetMapping("/user/{userId}")
    public List<Map<String, Object>> getFavorites(
            @PathVariable Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return favoriteRepository.findAll().stream()
                .filter(f -> f.getUser().getId().equals(userId))
                .map(f -> Map.<String, Object>of(
                        "favoriteId", f.getId(),
                        "medicineId", f.getMedicine().getId(),
                        "medicineName", f.getMedicine().getName()))
                .toList();
    }

    @DeleteMapping("/{favoriteId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFavorite(@PathVariable Long favoriteId) {
        Favorite favorite = favoriteRepository.findById(favoriteId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Favorite not found"));

        favoriteRepository.delete(favorite);
    }
}
