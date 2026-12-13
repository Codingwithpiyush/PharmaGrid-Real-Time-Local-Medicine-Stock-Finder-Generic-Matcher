
package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.entity.Pharmacy;
import com.pharmagrid.pharmagrid.repository.PharmacyRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PharmacyService {

    private final PharmacyRepository pharmacyRepository;

    public PharmacyService(PharmacyRepository pharmacyRepository) {
        this.pharmacyRepository = pharmacyRepository;
    }

    public List<Pharmacy> getAllActivePharmacies() {
        return pharmacyRepository.findByActiveTrue();
    }

    public Pharmacy getPharmacyById(Long id) {
        return pharmacyRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Pharmacy not found: " + id));
    }

    public List<Pharmacy> getPharmaciesByCity(String city) {
        return pharmacyRepository.findByCityIgnoreCase(city);
    }

    public Pharmacy addPharmacy(Pharmacy pharmacy) {
        return pharmacyRepository.save(pharmacy);
    }
}
