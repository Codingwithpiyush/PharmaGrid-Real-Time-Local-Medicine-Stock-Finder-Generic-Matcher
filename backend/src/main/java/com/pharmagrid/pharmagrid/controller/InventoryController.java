
package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.dto.InventoryRequest;
import com.pharmagrid.pharmagrid.entity.Inventory;
import com.pharmagrid.pharmagrid.service.InventoryService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "http://localhost:5173")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @PostMapping
    public ResponseEntity<Inventory> addInventory(
            @RequestBody InventoryRequest request) {
        Inventory saved = inventoryService.addInventory(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<Inventory>> getAllInventory() {
        return ResponseEntity.ok(inventoryService.getAllInventory());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Inventory> getInventoryById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                inventoryService.getInventoryById(id));
    }

    @GetMapping("/pharmacy/{pharmacyId}")
    public ResponseEntity<List<Inventory>> getPharmacyInventory(
            @PathVariable Long pharmacyId) {
        return ResponseEntity.ok(
                inventoryService.getPharmacyInventory(pharmacyId));
    }

    @GetMapping("/medicine/{medicineId}")
    public ResponseEntity<List<Inventory>> getMedicineInventory(
            @PathVariable Long medicineId) {
        return ResponseEntity.ok(
                inventoryService.getMedicineInventory(medicineId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Inventory> updateInventory(
            @PathVariable Long id,
            @RequestBody InventoryRequest request) {

        Inventory updated = inventoryService.updateInventory(
                id, request.getQuantity(), request.getPrice());

        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteInventory(
            @PathVariable Long id) {
        inventoryService.deleteInventory(id);

        return ResponseEntity.ok(
                Map.of("message", "Inventory deleted successfully"));
    }
}
