
package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.entity.StockAlert;
import com.pharmagrid.pharmagrid.entity.User;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.repository.StockAlertRepository;
import com.pharmagrid.pharmagrid.repository.UserRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StockAlertService {

    private final StockAlertRepository stockAlertRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    public StockAlertService(
            StockAlertRepository stockAlertRepository,
            UserRepository userRepository,
            MedicineRepository medicineRepository) {
        this.stockAlertRepository = stockAlertRepository;
        this.userRepository = userRepository;
        this.medicineRepository = medicineRepository;
    }

    @Transactional
    public StockAlert createAlert(Long userId, Long medicineId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found"));

        StockAlert alert = new StockAlert();
        alert.setUser(user);
        alert.setMedicine(medicine);
        alert.setActive(true);
        alert.setNotified(false);

        return stockAlertRepository.save(alert);
    }

    @Transactional(readOnly = true)
    public List<StockAlert> getUserAlerts(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return stockAlertRepository.findByUserIdAndActiveTrue(userId);
    }

    @Transactional(readOnly = true)
    public List<StockAlert> getMedicineAlerts(Long medicineId) {
        return stockAlertRepository
                .findByMedicineIdAndActiveTrue(medicineId);
    }

    @Transactional(readOnly = true)
    public List<StockAlert> getUnnotifiedAlerts(Long medicineId) {
        return stockAlertRepository
                .findByMedicineIdAndNotifiedFalseAndActiveTrue(medicineId);
    }

    @Transactional(readOnly = true)
    public List<StockAlert> getPharmacyAlerts(Long pharmacyId) {
        return stockAlertRepository
                .findByPharmacyIdAndActiveTrue(pharmacyId);
    }

    @Transactional
    public StockAlert deactivateAlert(Long alertId) {
        StockAlert alert = stockAlertRepository.findById(alertId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Stock alert not found"));

        alert.setActive(false);
        return stockAlertRepository.save(alert);
    }

    @Transactional
    public StockAlert markAsNotified(Long alertId) {
        StockAlert alert = stockAlertRepository.findById(alertId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Stock alert not found"));

        alert.setNotified(true);
        return stockAlertRepository.save(alert);
    }
}
