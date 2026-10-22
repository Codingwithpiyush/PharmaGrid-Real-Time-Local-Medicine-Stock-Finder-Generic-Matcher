
package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.dto.InventoryRequest;
import com.pharmagrid.pharmagrid.entity.Inventory;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.entity.Pharmacy;
import com.pharmagrid.pharmagrid.repository.InventoryRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import com.pharmagrid.pharmagrid.repository.PharmacyRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final MedicineRepository medicineRepository;
    private final PharmacyRepository pharmacyRepository;

    public InventoryService(
            InventoryRepository inventoryRepository,
            MedicineRepository medicineRepository,
            PharmacyRepository pharmacyRepository) {
        this.inventoryRepository = inventoryRepository;
        this.medicineRepository = medicineRepository;
        this.pharmacyRepository = pharmacyRepository;
    }

    @Transactional
    public Inventory addInventory(InventoryRequest request) {
        validate(request);

        Long pharmacyId = request.getPharmacyId();
        Long medicineId = request.getMedicineId();

        Pharmacy pharmacy = pharmacyRepository.findById(pharmacyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pharmacy not found"));

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found"));

        if (inventoryRepository.existsByPharmacy_IdAndMedicine_Id(
                pharmacyId, medicineId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This medicine already exists in this pharmacy");
        }

        Inventory inventory = new Inventory();
        inventory.setPharmacy(pharmacy);
        inventory.setMedicine(medicine);
        inventory.setQuantity(request.getQuantity());
        inventory.setPrice(request.getPrice());

        return inventoryRepository.save(inventory);
    }

    @Transactional(readOnly = true)
    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Inventory> getPharmacyInventory(Long pharmacyId) {
        if (!pharmacyRepository.existsById(pharmacyId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Pharmacy not found");
        }

        return inventoryRepository.findByPharmacy_Id(pharmacyId);
    }

    @Transactional(readOnly = true)
    public Inventory getInventoryById(Long id) {
        return inventoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Inventory not found"));
    }

    @Transactional
    public Inventory updateInventory(
            Long id, Integer quantity, Double price) {

        validateStock(quantity, price);

        Inventory inventory = getInventoryById(id);
        inventory.setQuantity(quantity);
        inventory.setPrice(price);

        return inventoryRepository.save(inventory);
    }

    @Transactional
    public void deleteInventory(Long id) {
        Inventory inventory = getInventoryById(id);
        inventoryRepository.delete(inventory);
    }

    @Transactional(readOnly = true)
    public List<Inventory> getMedicineInventory(Long medicineId) {
        if (!medicineRepository.existsById(medicineId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Medicine not found");
        }

        return inventoryRepository.findByMedicine_Id(medicineId);
    }

    private void validate(InventoryRequest request) {
        if (request == null
                || request.getPharmacyId() == null
                || request.getMedicineId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Pharmacy ID and medicine ID are required");
        }

        validateStock(request.getQuantity(), request.getPrice());
    }

    private void validateStock(Integer quantity, Double price) {
        if (quantity == null || quantity < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be zero or greater");
        }

        if (price == null || !Double.isFinite(price) || price < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Price must be a valid non-negative number");
        }
    }
}
