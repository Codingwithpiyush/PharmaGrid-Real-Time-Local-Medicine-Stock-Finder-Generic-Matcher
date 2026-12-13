package com.pharmagrid.pharmagrid.config;

import com.pharmagrid.pharmagrid.entity.Inventory;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.entity.Pharmacy;
import com.pharmagrid.pharmagrid.repository.InventoryRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import com.pharmagrid.pharmagrid.repository.PharmacyRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Idempotently seeds realistic partnered pharmacies, 120 medicines across all
 * 10 therapeutic categories (12 per category), and live pharmacy inventory quantities/prices.
 */
@Component
public class CatalogDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(CatalogDataSeeder.class);

    private record SeedMedicine(
            String name,
            String brandName,
            String activeIngredient,
            String strength,
            String dosageForm,
            String manufacturer,
            String category,
            boolean prescriptionRequired,
            double basePrice
    ) {}

    private final MedicineRepository medicineRepository;
    private final PharmacyRepository pharmacyRepository;
    private final InventoryRepository inventoryRepository;

    public CatalogDataSeeder(
            MedicineRepository medicineRepository,
            PharmacyRepository pharmacyRepository,
            InventoryRepository inventoryRepository) {
        this.medicineRepository = medicineRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        List<Pharmacy> pharmacies = ensurePharmacies();
        if (pharmacies.isEmpty()) {
            return;
        }

        Map<String, Medicine> existingByName = new HashMap<>();
        for (Medicine m : medicineRepository.findAll()) {
            if (m.getName() != null) {
                existingByName.put(m.getName().trim().toLowerCase(), m);
            }
        }

        List<SeedMedicine> catalog = buildCatalog();
        int createdMedicines = 0;
        int createdInventory = 0;

        for (int idx = 0; idx < catalog.size(); idx++) {
            SeedMedicine spec = catalog.get(idx);
            String key = spec.name().trim().toLowerCase();
            Medicine medicine = existingByName.get(key);

            if (medicine == null) {
                medicine = new Medicine();
                medicine.setName(spec.name());
                medicine.setBrandName(spec.brandName());
                medicine.setActiveIngredient(spec.activeIngredient());
                medicine.setStrength(spec.strength());
                medicine.setDosageForm(spec.dosageForm());
                medicine.setManufacturer(spec.manufacturer());
                medicine.setCategory(spec.category());
                medicine.setPrescriptionRequired(spec.prescriptionRequired());
                medicine = medicineRepository.save(medicine);
                existingByName.put(key, medicine);
                createdMedicines++;
            } else if (medicine.getCategory() == null || medicine.getCategory().isBlank()) {
                medicine.setCategory(spec.category());
                medicine = medicineRepository.save(medicine);
            }

            // Ensure stock exists at 2-4 pharmacies
            int existingStockCount = inventoryRepository.findByMedicine_Id(medicine.getId()).size();
            if (existingStockCount == 0) {
                int targetPharmacies = Math.min(pharmacies.size(), 2 + (idx % 3));
                for (int pIdx = 0; pIdx < targetPharmacies; pIdx++) {
                    Pharmacy pharmacy = pharmacies.get((idx + pIdx) % pharmacies.size());
                    if (!inventoryRepository.existsByPharmacy_IdAndMedicine_Id(pharmacy.getId(), medicine.getId())) {
                        Inventory inv = new Inventory();
                        inv.setPharmacy(pharmacy);
                        inv.setMedicine(medicine);
                        inv.setQuantity(12 + ((idx * 7 + pIdx * 5) % 34));
                        double priceOffset = pIdx * 1.5;
                        inv.setPrice(Math.round((spec.basePrice() + priceOffset) * 100.0) / 100.0);
                        inv.setAvailable(true);
                        inventoryRepository.save(inv);
                        createdInventory++;
                    }
                }
            }
        }

        if (createdMedicines > 0 || createdInventory > 0) {
            log.info("CatalogDataSeeder synchronized {} new medicines and {} inventory records.",
                    createdMedicines, createdInventory);
        }
    }

    private List<Pharmacy> ensurePharmacies() {
        List<Pharmacy> active = pharmacyRepository.findByActiveTrue();
        if (!active.isEmpty()) {
            return active;
        }
        List<Pharmacy> all = pharmacyRepository.findAll();
        if (!all.isEmpty()) {
            return all;
        }

        List<Pharmacy> seeded = List.of(
                createPharmacy("Apollo Pharmacy Indiranagar", "1084, 12th Main Rd, HAL 2nd Stage", "Bengaluru", "Karnataka", "560038", "+91 80 2520 1122", 12.9784, 77.6408, "07:00 AM - 11:30 PM"),
                createPharmacy("MedPlus Chemist CMH Road", "42, CMH Road, Near Metro Pillar 68", "Bengaluru", "Karnataka", "560038", "+91 80 4115 8899", 12.9792, 77.6442, "08:00 AM - 11:00 PM"),
                createPharmacy("Jan Aushadhi Kendra Koramangala", "80 Feet Rd, 4th Block, Koramangala", "Bengaluru", "Karnataka", "560034", "+91 80 4150 9900", 12.9352, 77.6245, "08:30 AM - 10:00 PM"),
                createPharmacy("Noble Chemist HSR Layout", "27th Main Rd, Sector 1, HSR Layout", "Bengaluru", "Karnataka", "560102", "+91 80 2258 4411", 12.9121, 77.6446, "24 Hours"),
                createPharmacy("TrustCare Meds & Wellness", "ITPL Main Rd, Brookefield, Whitefield", "Bengaluru", "Karnataka", "560066", "+91 80 4092 7733", 12.9698, 77.7199, "08:00 AM - 11:00 PM")
        );
        return pharmacyRepository.saveAll(seeded);
    }

    private Pharmacy createPharmacy(
            String name,
            String address,
            String city,
            String state,
            String pincode,
            String phone,
            double lat,
            double lng,
            String hours) {
        Pharmacy p = new Pharmacy();
        p.setPharmacyName(name);
        p.setAddress(address);
        p.setCity(city);
        p.setState(state);
        p.setPincode(pincode);
        p.setPhoneNumber(phone);
        p.setLatitude(lat);
        p.setLongitude(lng);
        p.setOpeningHours(hours);
        p.setVerified(true);
        p.setActive(true);
        return p;
    }

    private List<SeedMedicine> buildCatalog() {
        return List.of(
                // Pain Relief (12)
                new SeedMedicine("Dolo 650mg Tablet", "Dolo 650", "Paracetamol", "650mg", "Tablet", "Micro Labs", "Pain Relief", false, 30.50),
                new SeedMedicine("Paracetamol 650mg Tablet", "Paracetamol", "Paracetamol", "650mg", "Tablet", "Cipla", "Pain Relief", false, 32.00),
                new SeedMedicine("Crocin 500 Advance Tablet", "Crocin Advance", "Paracetamol", "500mg", "Tablet", "Haleon", "Pain Relief", false, 22.00),
                new SeedMedicine("Calpol 500mg Tablet", "Calpol 500", "Paracetamol", "500mg", "Tablet", "GSK", "Pain Relief", false, 18.50),
                new SeedMedicine("Combiflam Tablet", "Combiflam", "Ibuprofen + Paracetamol", "400mg + 325mg", "Tablet", "Sanofi", "Pain Relief", false, 44.00),
                new SeedMedicine("Brufen 400mg Tablet", "Brufen", "Ibuprofen", "400mg", "Tablet", "Abbott", "Pain Relief", false, 26.00),
                new SeedMedicine("Zerodol-SP Tablet", "Zerodol-SP", "Aceclofenac + Paracetamol + Serratiopeptidase", "100mg + 325mg", "Tablet", "Ipca Labs", "Pain Relief", true, 124.00),
                new SeedMedicine("Voveran SR 100 Tablet", "Voveran SR", "Diclofenac Sodium", "100mg", "Tablet", "Novartis", "Pain Relief", true, 96.00),
                new SeedMedicine("Volini Pain Relief Gel 30g", "Volini Gel", "Diclofenac Diethylamine + Menthol", "30g", "Gel / Ointment", "Sun Pharma", "Pain Relief", false, 142.00),
                new SeedMedicine("Saridon Headache Relief Tablet", "Saridon", "Propyphenazone + Paracetamol + Caffeine", "10 tabs", "Tablet", "Bayer", "Pain Relief", false, 46.00),
                new SeedMedicine("Meftal-Spas Tablet", "Meftal-Spas", "Mefenamic Acid + Dicyclomine", "250mg + 10mg", "Tablet", "Blue Cross", "Pain Relief", true, 54.00),
                new SeedMedicine("Flexon Tablet", "Flexon", "Ibuprofen + Paracetamol", "400mg + 500mg", "Tablet", "Aristo Pharma", "Pain Relief", false, 29.00),

                // Cold & Flu (12)
                new SeedMedicine("Cetirizine 10mg Tablet", "Cetzine", "Cetirizine Hydrochloride", "10mg", "Tablet", "Dr. Reddy's", "Cold & Flu", false, 18.50),
                new SeedMedicine("Sinarest New Tablet", "Sinarest", "Paracetamol + Phenylephrine + Chlorpheniramine", "500mg", "Tablet", "Centaur", "Cold & Flu", false, 58.00),
                new SeedMedicine("Cheston Cold Tablet", "Cheston Cold", "Cetirizine + Phenylephrine + Paracetamol", "500mg", "Tablet", "Cipla", "Cold & Flu", false, 48.00),
                new SeedMedicine("Dolo Cold & Flu Tablet", "Dolo Cold", "Paracetamol + Caffeine + Phenylephrine", "500mg", "Tablet", "Micro Labs", "Cold & Flu", false, 54.00),
                new SeedMedicine("Allegra 120mg Tablet", "Allegra", "Fexofenadine Hydrochloride", "120mg", "Tablet", "Sanofi", "Cold & Flu", false, 215.00),
                new SeedMedicine("Benadryl Cough Formula Syrup", "Benadryl", "Diphenhydramine + Ammonium Chloride", "150ml", "Syrup", "Johnson & Johnson", "Cold & Flu", false, 138.00),
                new SeedMedicine("Otrivin Oxy Fast Relief Spray", "Otrivin", "Oxymetazoline Hydrochloride", "10ml", "Drops", "Haleon", "Cold & Flu", false, 102.00),
                new SeedMedicine("Vicks Action 500 Advanced Tablet", "Vicks Action 500", "Paracetamol + Phenylephrine + Caffeine", "10 tabs", "Tablet", "Procter & Gamble", "Cold & Flu", false, 52.00),
                new SeedMedicine("Levocet 5mg Tablet", "Levocet", "Levocetirizine Dihydrochloride", "5mg", "Tablet", "Hetero Healthcare", "Cold & Flu", false, 36.00),
                new SeedMedicine("Grilinctus Cough Syrup 100ml", "Grilinctus", "Dextromethorphan + Chlorpheniramine", "100ml", "Syrup", "Franco-Indian", "Cold & Flu", false, 128.00),
                new SeedMedicine("Nasivion Classic Adult Nasal Drops", "Nasivion", "Oxymetazoline Hydrochloride", "10ml", "Drops", "Procter & Gamble", "Cold & Flu", false, 98.00),
                new SeedMedicine("Cofsils Lozenges Ginger Lemon", "Cofsils", "Amylmetacresol + Dichlorobenzyl Alcohol", "10 lozenges", "Tablet", "Cipla", "Cold & Flu", false, 35.00),

                // Diabetes (12)
                new SeedMedicine("Metformin 500mg SR Tablet", "Glycomet SR", "Metformin Hydrochloride", "500mg", "Tablet", "USV Ltd", "Diabetes", true, 44.00),
                new SeedMedicine("Glycomet-GP 1 Tablet", "Glycomet-GP", "Glimepiride + Metformin", "1mg + 500mg", "Tablet", "USV Ltd", "Diabetes", true, 148.00),
                new SeedMedicine("Janumet 50/500 Tablet", "Janumet", "Sitagliptin + Metformin", "50mg + 500mg", "Tablet", "MSD", "Diabetes", true, 315.00),
                new SeedMedicine("Galvus Met 50/500 Tablet", "Galvus Met", "Vildagliptin + Metformin", "50mg + 500mg", "Tablet", "Novartis", "Diabetes", true, 328.00),
                new SeedMedicine("Amaryl 1mg Tablet", "Amaryl", "Glimepiride", "1mg", "Tablet", "Sanofi", "Diabetes", true, 118.00),
                new SeedMedicine("Trajenta 5mg Tablet", "Trajenta", "Linagliptin", "5mg", "Tablet", "Boehringer", "Diabetes", true, 540.00),
                new SeedMedicine("Glycomet-GP 2 Tablet", "Glycomet-GP 2", "Glimepiride + Metformin", "2mg + 500mg", "Tablet", "USV Ltd", "Diabetes", true, 185.00),
                new SeedMedicine("Jardiance 10mg Tablet", "Jardiance", "Empagliflozin", "10mg", "Tablet", "Boehringer", "Diabetes", true, 595.00),
                new SeedMedicine("Forxiga 10mg Tablet", "Forxiga", "Dapagliflozin", "10mg", "Tablet", "AstraZeneca", "Diabetes", true, 510.00),
                new SeedMedicine("Istamet 50/500 Tablet", "Istamet", "Sitagliptin + Metformin", "50mg + 500mg", "Tablet", "Sun Pharma", "Diabetes", true, 285.00),
                new SeedMedicine("Glimestar-M 1 Tablet", "Glimestar-M", "Glimepiride + Metformin", "1mg + 500mg", "Tablet", "Mankind Pharma", "Diabetes", true, 98.00),
                new SeedMedicine("Voglitor 0.2mg Tablet", "Voglitor", "Voglibose", "0.2mg", "Tablet", "Torrent Pharma", "Diabetes", true, 84.00),

                // Vitamins (12)
                new SeedMedicine("Zincovit Multivitamin Tablet", "Zincovit", "Multivitamins + Minerals + Zinc", "15 tabs", "Tablet", "Apex Labs", "Vitamins", false, 105.00),
                new SeedMedicine("Shelcal 500mg Tablet", "Shelcal 500", "Elemental Calcium + Vitamin D3", "500mg + 250IU", "Tablet", "Torrent Pharma", "Vitamins", false, 132.00),
                new SeedMedicine("Neurobion Forte Tablet", "Neurobion Forte", "Vitamin B1 + B6 + B12", "30 tabs", "Tablet", "Procter & Gamble", "Vitamins", false, 41.00),
                new SeedMedicine("Becadexamin Multivitamin Capsule", "Becadexamin", "Multivitamins + Multimineral", "30 caps", "Capsule", "GSK", "Vitamins", false, 52.00),
                new SeedMedicine("Limcee 500mg Chewable Tablet", "Limcee", "Vitamin C (Ascorbic Acid)", "500mg", "Tablet", "Abbott", "Vitamins", false, 24.50),
                new SeedMedicine("Evion 400mg Capsule", "Evion 400", "Tocopheryl Acetate (Vitamin E)", "400mg", "Capsule", "Procter & Gamble", "Vitamins", false, 38.00),
                new SeedMedicine("Becosules Capsule", "Becosules", "Vitamin B-Complex + Vitamin C", "20 caps", "Capsule", "Pfizer", "Vitamins", false, 54.00),
                new SeedMedicine("Supradyn Daily Multivitamin Tablet", "Supradyn", "12 Vitamins + 5 Minerals + Trace Elements", "15 tabs", "Tablet", "Bayer", "Vitamins", false, 64.00),
                new SeedMedicine("Uprise-D3 60K Capsule", "Uprise-D3", "Cholecalciferol (Vitamin D3)", "60000 IU", "Capsule", "Alkem Labs", "Vitamins", false, 275.00),
                new SeedMedicine("Revital H Daily Health Capsule", "Revital H", "Ginseng + Multivitamins + Minerals", "10 caps", "Capsule", "Sun Pharma", "Vitamins", false, 110.00),
                new SeedMedicine("A to Z NS+ Tablet", "A to Z", "Multivitamins + Lycopene + Zinc", "15 tabs", "Tablet", "Alkem Labs", "Vitamins", false, 118.00),
                new SeedMedicine("Gemcal Capsule", "Gemcal", "Calcitriol + Calcium + Zinc", "15 caps", "Capsule", "Alkem Labs", "Vitamins", false, 298.00),

                // Heart Care (12)
                new SeedMedicine("Telma 40 Tablet", "Telma 40", "Telmisartan", "40mg", "Tablet", "Glenmark", "Heart Care", true, 118.00),
                new SeedMedicine("Atorva 10mg Tablet", "Atorva", "Atorvastatin", "10mg", "Tablet", "Zydus", "Heart Care", true, 92.00),
                new SeedMedicine("Ecosprin 75mg Tablet", "Ecosprin 75", "Aspirin", "75mg", "Tablet", "USV Ltd", "Heart Care", false, 16.00),
                new SeedMedicine("Stamlo 5mg Tablet", "Stamlo", "Amlodipine Besilate", "5mg", "Tablet", "Dr. Reddy's", "Heart Care", true, 64.00),
                new SeedMedicine("Concor 5mg Tablet", "Concor", "Bisoprolol Fumarate", "5mg", "Tablet", "Merck", "Heart Care", true, 112.00),
                new SeedMedicine("Rosuvas 10mg Tablet", "Rosuvas", "Rosuvastatin", "10mg", "Tablet", "Sun Pharma", "Heart Care", true, 178.00),
                new SeedMedicine("Telma-H Tablet", "Telma-H", "Telmisartan + Hydrochlorothiazide", "40mg + 12.5mg", "Tablet", "Glenmark", "Heart Care", true, 198.00),
                new SeedMedicine("Amlokind-AT Tablet", "Amlokind-AT", "Amlodipine + Atenolol", "5mg + 50mg", "Tablet", "Mankind Pharma", "Heart Care", true, 48.00),
                new SeedMedicine("Clopilet 75mg Tablet", "Clopilet", "Clopidogrel", "75mg", "Tablet", "Sun Pharma", "Heart Care", true, 88.00),
                new SeedMedicine("Metolar XR 50 Tablet", "Metolar XR", "Metoprolol Succinate", "50mg", "Tablet", "Cipla", "Heart Care", true, 96.00),
                new SeedMedicine("Olmezest 20mg Tablet", "Olmezest", "Olmesartan Medoxomil", "20mg", "Tablet", "Sun Pharma", "Heart Care", true, 146.00),
                new SeedMedicine("Deplatt 75mg Tablet", "Deplatt", "Clopidogrel Bisulphate", "75mg", "Tablet", "Torrent Pharma", "Heart Care", true, 94.00),

                // Skin Care (12)
                new SeedMedicine("Cetaphil Gentle Skin Cleanser 125ml", "Cetaphil", "Niacinamide + Panthenol + Glycerin", "125ml", "Gel / Ointment", "Galderma", "Skin Care", false, 399.00),
                new SeedMedicine("Derma Shield SPF 40 Sunscreen Gel", "Derma Shield", "Octinoxate + Avobenzone + Zinc Oxide", "50g", "Gel / Ointment", "Glenmark", "Skin Care", false, 549.00),
                new SeedMedicine("Candid-B Cream 20g", "Candid-B", "Clotrimazole + Beclomethasone", "20g", "Gel / Ointment", "Glenmark", "Skin Care", true, 145.00),
                new SeedMedicine("Soframycin Skin Cream 30g", "Soframycin", "Framycetin Sulphate", "30g", "Gel / Ointment", "Sanofi", "Skin Care", false, 58.00),
                new SeedMedicine("Betnovate-N Skin Cream 20g", "Betnovate-N", "Betamethasone + Neomycin", "20g", "Gel / Ointment", "GSK", "Skin Care", true, 54.00),
                new SeedMedicine("Clocip Antifungal Cream 15g", "Clocip", "Clotrimazole", "1% w/w", "Gel / Ointment", "Cipla", "Skin Care", false, 62.00),
                new SeedMedicine("CeraVe Moisturising Lotion 100ml", "CeraVe", "Ceramides + Hyaluronic Acid", "100ml", "Gel / Ointment", "L'Oreal", "Skin Care", false, 590.00),
                new SeedMedicine("La Shield Fisico SPF 50 Sunscreen", "La Shield", "Zinc Oxide Mineral Sunscreen", "50g", "Gel / Ointment", "Glenmark", "Skin Care", false, 680.00),
                new SeedMedicine("Sebamed Clear Face Care Gel 50ml", "Sebamed", "Aloe Barbadensis + Hyaluronic Acid + Panthenol", "50ml", "Gel / Ointment", "Sebapharma", "Skin Care", false, 476.00),
                new SeedMedicine("Venusia Max Intensive Moisturizing Cream", "Venusia Max", "Shea Butter + Aloe + Glycerin", "150g", "Gel / Ointment", "Dr. Reddy's", "Skin Care", false, 515.00),
                new SeedMedicine("Lulifin Antifungal Cream 20g", "Lulifin", "Luliconazole", "1% w/w", "Gel / Ointment", "Sun Pharma", "Skin Care", true, 245.00),
                new SeedMedicine("Acne-UV Gel SPF 50 30g", "Acne-UV", "Broad Spectrum Matte Sunscreen", "30g", "Gel / Ointment", "Ipca Labs", "Skin Care", false, 520.00),

                // Antibiotics (12)
                new SeedMedicine("Augmentin 625 Duo Tablet", "Augmentin", "Amoxicillin + Clavulanic Acid", "500mg + 125mg", "Tablet", "GSK", "Antibiotics", true, 201.50),
                new SeedMedicine("Moxikind-CV 625 Tablet", "Moxikind-CV", "Amoxicillin + Clavulanic Acid", "500mg + 125mg", "Tablet", "Mankind Pharma", "Antibiotics", true, 165.00),
                new SeedMedicine("Azithral 500mg Tablet", "Azithral", "Azithromycin", "500mg", "Tablet", "Alembic", "Antibiotics", true, 119.00),
                new SeedMedicine("Taxim-O 200mg Tablet", "Taxim-O", "Cefixime", "200mg", "Tablet", "Alkem Labs", "Antibiotics", true, 108.00),
                new SeedMedicine("Ciplox 500mg Tablet", "Ciplox", "Ciprofloxacin", "500mg", "Tablet", "Cipla", "Antibiotics", true, 46.00),
                new SeedMedicine("Monocef-O 200mg Tablet", "Monocef-O", "Cefpodoxime Proxetil", "200mg", "Tablet", "Aristo Pharma", "Antibiotics", true, 152.00),
                new SeedMedicine("Clavam 625 Tablet", "Clavam 625", "Amoxicillin + Clavulanic Acid", "500mg + 125mg", "Tablet", "Alkem Labs", "Antibiotics", true, 189.00),
                new SeedMedicine("Azee 500mg Tablet", "Azee 500", "Azithromycin", "500mg", "Tablet", "Cipla", "Antibiotics", true, 118.00),
                new SeedMedicine("Zifi 200mg Tablet", "Zifi 200", "Cefixime", "200mg", "Tablet", "FDC Ltd", "Antibiotics", true, 106.00),
                new SeedMedicine("Oflox 200mg Tablet", "Oflox 200", "Ofloxacin", "200mg", "Tablet", "Cipla", "Antibiotics", true, 78.00),
                new SeedMedicine("Doxy-1 L-DR Forte Capsule", "Doxy-1", "Doxycycline + Lactic Acid Bacillus", "100mg", "Capsule", "USV Ltd", "Antibiotics", true, 92.00),
                new SeedMedicine("Cefakind 500mg Tablet", "Cefakind", "Cefuroxime Axetil", "500mg", "Tablet", "Mankind Pharma", "Antibiotics", true, 340.00),

                // Gastrointestinal (12)
                new SeedMedicine("Pantoprazole 40mg Tablet", "Pan 40", "Pantoprazole Sodium", "40mg", "Tablet", "Alkem Labs", "Gastrointestinal", true, 28.00),
                new SeedMedicine("Pan-D Capsule", "Pan-D", "Pantoprazole + Domperidone", "40mg + 30mg", "Capsule", "Alkem Labs", "Gastrointestinal", true, 198.00),
                new SeedMedicine("Omez 20mg Capsule", "Omez", "Omeprazole", "20mg", "Capsule", "Dr. Reddy's", "Gastrointestinal", false, 56.00),
                new SeedMedicine("Digene Antacid Gel 200ml", "Digene", "Magnesium Hydroxide + Simethicone", "200ml", "Syrup", "Abbott", "Gastrointestinal", false, 148.00),
                new SeedMedicine("Gelusil MPS Mint Syrup 200ml", "Gelusil", "Aluminium Hydroxide + Magnesium Hydroxide", "200ml", "Syrup", "Pfizer", "Gastrointestinal", false, 134.00),
                new SeedMedicine("Razo-D Capsule", "Razo-D", "Rabeprazole + Domperidone", "20mg + 30mg", "Capsule", "Dr. Reddy's", "Gastrointestinal", true, 210.00),
                new SeedMedicine("Pantocid DSR Capsule", "Pantocid DSR", "Pantoprazole + Domperidone", "40mg + 30mg", "Capsule", "Sun Pharma", "Gastrointestinal", true, 205.00),
                new SeedMedicine("Rantac 150mg Tablet", "Rantac", "Ranitidine Hydrochloride", "150mg", "Tablet", "JB Chemicals", "Gastrointestinal", false, 42.00),
                new SeedMedicine("Ondem 4mg Tablet", "Ondem", "Ondansetron", "4mg", "Tablet", "Alkem Labs", "Gastrointestinal", true, 54.00),
                new SeedMedicine("Econorm 250mg Sachet", "Econorm", "Saccharomyces Boulardii Probiotic", "250mg", "Capsule", "Dr. Reddy's", "Gastrointestinal", false, 52.00),
                new SeedMedicine("Cremaffin Plus Syrup 200ml", "Cremaffin Plus", "Liquid Paraffin + Milk of Magnesia", "200ml", "Syrup", "Abbott", "Gastrointestinal", false, 245.00),
                new SeedMedicine("Electral ORS Powder 21.8g", "Electral", "Oral Rehydration Salts WHO Formula", "21.8g", "Tablet", "FDC Ltd", "Gastrointestinal", false, 22.00),

                // Respiratory (12)
                new SeedMedicine("Montair LC Tablet", "Montair LC", "Montelukast + Levocetirizine", "10mg + 5mg", "Tablet", "Cipla", "Respiratory", true, 185.00),
                new SeedMedicine("Asthalin 100mcg Inhaler", "Asthalin", "Salbutamol Sulphate", "100mcg", "Inhaler", "Cipla", "Respiratory", true, 148.00),
                new SeedMedicine("Budecort 200mcg Inhaler", "Budecort", "Budesonide", "200mcg", "Inhaler", "Cipla", "Respiratory", true, 345.00),
                new SeedMedicine("Ascoril LS Syrup 100ml", "Ascoril LS", "Levosalbutamol + Ambroxol + Guaiphenesin", "100ml", "Syrup", "Glenmark", "Respiratory", true, 118.00),
                new SeedMedicine("Mucolite Syrup 100ml", "Mucolite", "Ambroxol Hydrochloride", "100ml", "Syrup", "Dr. Reddy's", "Respiratory", false, 94.00),
                new SeedMedicine("Deriphyllin Retard 150 Tablet", "Deriphyllin", "Etofylline + Theophylline", "150mg", "Tablet", "Zydus", "Respiratory", true, 32.00),
                new SeedMedicine("Foracort 200 Inhaler", "Foracort", "Formoterol + Budesonide", "200mcg", "Inhaler", "Cipla", "Respiratory", true, 415.00),
                new SeedMedicine("Alex Cough Syrup 100ml", "Alex", "Dextromethorphan + Chlorpheniramine", "100ml", "Syrup", "Glenmark", "Respiratory", false, 129.00),
                new SeedMedicine("Telekast-L Tablet", "Telekast-L", "Montelukast + Levocetirizine", "10mg + 5mg", "Tablet", "Lupin", "Respiratory", true, 178.00),
                new SeedMedicine("Duolin Inhaler", "Duolin", "Levosalbutamol + Ipratropium Bromide", "200md", "Inhaler", "Cipla", "Respiratory", true, 265.00),
                new SeedMedicine("Asthakind-DX Syrup 100ml", "Asthakind-DX", "Dextromethorphan + Phenylephrine", "100ml", "Syrup", "Mankind Pharma", "Respiratory", false, 88.00),
                new SeedMedicine("Mucinac 600 Effervescent Tablet", "Mucinac 600", "Acetylcysteine", "600mg", "Tablet", "Cipla", "Respiratory", true, 295.00),

                // Eye Care (12)
                new SeedMedicine("Refresh Tears Eye Drops 10ml", "Refresh Tears", "Carboxymethylcellulose Sodium", "0.5% w/v", "Drops", "Allergan", "Eye Care", false, 140.00),
                new SeedMedicine("Moxiflox Eye Drops 5ml", "Moxiflox", "Moxifloxacin", "0.5% w/v", "Drops", "Cipla", "Eye Care", true, 128.00),
                new SeedMedicine("Ciplox Eye/Ear Drops 10ml", "Ciplox Drops", "Ciprofloxacin", "0.3% w/v", "Drops", "Cipla", "Eye Care", true, 24.00),
                new SeedMedicine("Systane Ultra Lubricant Drops 10ml", "Systane Ultra", "Polyethylene Glycol + Propylene Glycol", "10ml", "Drops", "Alcon", "Eye Care", false, 420.00),
                new SeedMedicine("Pataday Eye Drops 2.5ml", "Pataday", "Olopatadine Hydrochloride", "0.2% w/v", "Drops", "Alcon", "Eye Care", true, 495.00),
                new SeedMedicine("Tears Naturale II Eye Drops 15ml", "Tears Naturale", "Dextran 70 + Hypromellose", "15ml", "Drops", "Alcon", "Eye Care", false, 165.00),
                new SeedMedicine("Vigamox Ophthalmic Solution 5ml", "Vigamox", "Moxifloxacin", "0.5% w/v", "Drops", "Novartis", "Eye Care", true, 310.00),
                new SeedMedicine("Lubristar Eye Drops 10ml", "Lubristar", "Carboxymethylcellulose Sodium", "1% w/v", "Drops", "Mankind Pharma", "Eye Care", false, 118.00),
                new SeedMedicine("I-Kul Plus Eye Drops 10ml", "I-Kul Plus", "Naphazoline + Chlorpheniramine", "10ml", "Drops", "Centaur", "Eye Care", false, 72.00),
                new SeedMedicine("Toba Eye Drops 5ml", "Toba", "Tobramycin", "0.3% w/v", "Drops", "Sun Pharma", "Eye Care", true, 86.00),
                new SeedMedicine("Mahaflox Eye Drops 5ml", "Mahaflox", "Moxifloxacin", "0.5% w/v", "Drops", "Mankind Pharma", "Eye Care", true, 112.00),
                new SeedMedicine("Optive Lubricating Eye Drops 10ml", "Optive", "Carboxymethylcellulose + Glycerin", "10ml", "Drops", "Allergan", "Eye Care", false, 365.00)
        );
    }
}
