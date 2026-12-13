package com.pharmagrid.pharmagrid.service;

import com.pharmagrid.pharmagrid.entity.Inventory;
import com.pharmagrid.pharmagrid.entity.Medicine;
import com.pharmagrid.pharmagrid.entity.Pharmacy;
import com.pharmagrid.pharmagrid.repository.InventoryRepository;
import com.pharmagrid.pharmagrid.repository.MedicineRepository;
import com.pharmagrid.pharmagrid.repository.PharmacyRepository;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Provides symptom guidance, live medicine location/cost lookup, generic substitution,
 * and pharmacy discovery backed directly by PharmaGrid's database.
 */
@Service
public class ChatAssistantService {

    public record PharmacyStockInfo(
            Long pharmacyId,
            String pharmacyName,
            String address,
            String city,
            String phone,
            String openingHours,
            Double price,
            Integer quantity,
            Double distanceKm
    ) {}

    public record MedicineCard(
            Long id,
            String name,
            String brandName,
            String activeIngredient,
            boolean prescriptionRequired,
            Double minPrice,
            List<PharmacyStockInfo> pharmacies
    ) {}

    public record ChatResponse(
            String reply,
            List<MedicineCard> medicines,
            String suggestedTab,
            String suggestedQuery,
            List<String> quickReplies
    ) {}

    private record SymptomRule(
            List<String> keywords,
            String conditionLabel,
            List<String> searchTerms,
            String guidance
    ) {}

    private static final List<String> EMERGENCY_KEYWORDS = List.of(
            "chest pain", "can't breathe", "cannot breathe", "difficulty breathing",
            "shortness of breath", "unconscious", "fainted", "seizure", "stroke",
            "severe bleeding", "heart attack", "suicidal", "poisoning"
    );

    private static final List<SymptomRule> SYMPTOM_RULES = List.of(
            new SymptomRule(
                    List.of("fever", "temperature", "chills", "body ache", "body pain", "headache", "migraine", "pain"),
                    "Fever / Headache / Body Pain",
                    List.of("paracetamol", "dolo", "calpol", "crocin", "ibuprofen"),
                    "Paracetamol (e.g., Dolo 650, Calpol 500, Crocin) is commonly used OTC for mild-to-moderate fever, headache, and body pain. Stay hydrated and rest. Avoid exceeding 4g/day of paracetamol."
            ),
            new SymptomRule(
                    List.of("acidity", "gas", "heartburn", "acid reflux", "gastric", "stomach burn", "indigestion", "ulcer"),
                    "Acidity / Gas / Heartburn",
                    List.of("pantoprazole", "omeprazole", "rabeprazole", "antacid"),
                    "Acid-suppressing medicines like Pantoprazole 40mg (usually taken before breakfast) or antacids help relieve acidity and heartburn. Avoid spicy/oily meals late at night."
            ),
            new SymptomRule(
                    List.of("allergy", "allergic", "sneezing", "runny nose", "itching", "itchy", "rash", "hives", "cold", "blocked nose"),
                    "Cold / Allergy / Sneezing",
                    List.of("cetirizine", "cetzine", "montair", "levocetirizine", "loratadine"),
                    "Antihistamines like Cetirizine 10mg or Montair LC are commonly used for sneezing, runny nose, and skin allergies. Note that Cetirizine can cause mild drowsiness."
            ),
            new SymptomRule(
                    List.of("cough", "sore throat", "throat pain", "phlegm", "mucus", "congestion"),
                    "Cough / Sore Throat",
                    List.of("azithromycin", "montair", "cough", "syrup", "cetirizine"),
                    "Warm saline gargles, steam inhalation, and honey-ginger fluids help soothe a sore throat. For persistent cough or high fever, consult a doctor before taking antibiotics."
            ),
            new SymptomRule(
                    List.of("diarrhea", "loose motion", "dehydration", "vomiting", "nausea", "stomach upset"),
                    "Stomach Upset / Dehydration",
                    List.of("ors", "electrolyte", "ondansetron", "pantoprazole"),
                    "Oral Rehydration Salts (ORS) and plenty of clean fluids are the priority for loose motions or vomiting to prevent dehydration."
            ),
            new SymptomRule(
                    List.of("infection", "bacterial", "antibiotic", "toothache", "dental", "uti"),
                    "Possible Bacterial Infection",
                    List.of("augmentin", "amoxicillin", "azithromycin"),
                    "Bacterial infections often require prescription antibiotics such as Augmentin (Amoxicillin + Clavulanic Acid). Never self-medicate antibiotics without a doctor's prescription."
            ),
            new SymptomRule(
                    List.of("bp", "blood pressure", "hypertension"),
                    "Blood Pressure Management",
                    List.of("telma", "telmisartan", "amlodipine"),
                    "Blood pressure medicines (like Telma 40) are prescription-only and dosage depends on your readings. Please follow your physician's prescription."
            ),
            new SymptomRule(
                    List.of("sugar", "diabetes", "glucose"),
                    "Diabetes Care",
                    List.of("metformin", "glimepiride", "insulin"),
                    "Diabetes medications (like Metformin) require regular blood sugar monitoring and a doctor's prescription."
            ),
            new SymptomRule(
                    List.of("skin", "acne", "pimple", "dry skin", "sunscreen", "spf", "moisturizer", "cleanser", "fungal", "ringworm", "cream"),
                    "Skin Care & Dermatology",
                    List.of("cetaphil", "candid", "soframycin", "sunscreen", "clotrimazole", "moisturizer"),
                    "For daily gentle cleansing & barrier care, mild cleansers (like Cetaphil) and broad-spectrum SPF 40+ sunscreens are OTC options. For fungal rashes or medicated creams like Candid-B, consult a dermatologist or pharmacist."
            )
    );

    private final MedicineRepository medicineRepository;
    private final InventoryRepository inventoryRepository;
    private final PharmacyRepository pharmacyRepository;
    private final RagLlmClient ragLlmClient;

    public ChatAssistantService(
            MedicineRepository medicineRepository,
            InventoryRepository inventoryRepository,
            PharmacyRepository pharmacyRepository,
            RagLlmClient ragLlmClient) {
        this.medicineRepository = medicineRepository;
        this.inventoryRepository = inventoryRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.ragLlmClient = ragLlmClient;
    }

    public ChatResponse answer(String rawMessage, Double userLat, Double userLng) {
        return answer(rawMessage, userLat, userLng, List.of());
    }

    public ChatResponse answer(
            String rawMessage,
            Double userLat,
            Double userLng,
            List<RagLlmClient.ChatTurn> history) {
        String message = rawMessage == null ? "" : rawMessage.trim();
        String lower = message.toLowerCase();

        if (message.isBlank()) {
            return greetingResponse();
        }

        if (EMERGENCY_KEYWORDS.stream().anyMatch(lower::contains)) {
            return new ChatResponse(
                    "EMERGENCY ALERT: Symptoms like chest pain, difficulty breathing, severe bleeding, or loss of consciousness require immediate medical care. Please call 108 / 112 (India) or go to the nearest hospital emergency department right away.",
                    List.of(),
                    "pharmacies",
                    null,
                    List.of("Show nearest pharmacies", "Fever & headache guidance")
            );
        }

        List<Medicine> allMedicines = medicineRepository.findAll();
        ChatResponse retrieved = retrieveGroundedResponse(message, lower, allMedicines, userLat, userLng);

        if (ragLlmClient.hasAnyProvider()) {
            String systemPrompt = buildRagSystemPrompt(allMedicines, retrieved, userLat, userLng);
            Optional<String> llmReply = ragLlmClient.generate(systemPrompt, history, message);
            if (llmReply.isPresent()) {
                return new ChatResponse(
                        llmReply.get(),
                        retrieved.medicines(),
                        retrieved.suggestedTab(),
                        retrieved.suggestedQuery(),
                        retrieved.quickReplies()
                );
            }
        }

        return retrieved;
    }

    private ChatResponse retrieveGroundedResponse(
            String message,
            String lower,
            List<Medicine> allMedicines,
            Double userLat,
            Double userLng) {

        // 1. Check if user asked for generic / cheaper substitute
        if (containsAny(lower, "generic", "substitute", "alternative", "cheaper", "same salt", "composition")) {
            List<Medicine> matchedMeds = findMatchingMedicines(lower, allMedicines);
            if (!matchedMeds.isEmpty()) {
                return buildGenericSubstituteResponse(matchedMeds.get(0), allMedicines, userLat, userLng);
            }
        }

        // 2. Check if user specifically named a medicine (for location, price, availability)
        List<Medicine> matchedMedicines = findMatchingMedicines(lower, allMedicines);
        if (!matchedMedicines.isEmpty()) {
            return buildMedicineLookupResponse(matchedMedicines, userLat, userLng);
        }

        // 3. Check symptom-to-medicine rules
        List<SymptomRule> matchedSymptoms = SYMPTOM_RULES.stream()
                .filter(rule -> rule.keywords().stream().anyMatch(lower::contains))
                .toList();
        if (!matchedSymptoms.isEmpty()) {
            return buildSymptomResponse(matchedSymptoms, allMedicines, userLat, userLng);
        }

        // 4. Check pharmacy location / nearest pharmacy queries
        if (containsAny(lower, "pharmacy", "pharmacies", "chemist", "store", "shop", "located", "near me", "nearest", "open")) {
            return buildNearbyPharmaciesResponse(userLat, userLng);
        }

        // 5. Check platform help queries (prescription, reserve, hold, delivery, price)
        if (containsAny(lower, "prescription", "upload", "rx")) {
            return new ChatResponse(
                    "You can upload a photo or PDF of your doctor's prescription in the Prescriptions tab. PharmaGrid digitizes the medicines, checks nearby pharmacy stock, and highlights bio-equivalent generic alternatives.",
                    List.of(),
                    "prescriptions",
                    null,
                    List.of("Where is Dolo 650?", "Cheaper substitute for Augmentin", "Nearest pharmacies")
            );
        }

        if (containsAny(lower, "reserve", "hold", "order", "cart", "buy", "delivery", "pickup")) {
            return new ChatResponse(
                    "To reserve any medicine, search for it in Find Medicines, pick a nearby pharmacy with stock, and confirm an instant 15-minute hold (pickup at counter or delivery address). View active reservations in the Orders tab.",
                    List.of(),
                    "orders",
                    null,
                    List.of("Find Dolo 650", "Show nearest pharmacies", "I have fever and cold")
            );
        }

        if (containsAny(lower, "hi", "hello", "hey", "help", "what can you do")) {
            return greetingResponse();
        }

        // 6. Fallback: run broad token search across medicines in DB
        List<Medicine> tokenMatches = searchByTokens(lower, allMedicines);
        if (!tokenMatches.isEmpty()) {
            return buildMedicineLookupResponse(tokenMatches, userLat, userLng);
        }

        return new ChatResponse(
                "I can help you with:\n"
                        + "• Symptoms (e.g., \"I have fever and headache\" or \"acidity and gas\")\n"
                        + "• Medicine location & price (e.g., \"Where is Dolo 650 and what is its cost?\")\n"
                        + "• Cheaper generic substitutes (e.g., \"Generic substitute for Augmentin\")\n"
                        + "• Nearby open pharmacies & reservation help",
                List.of(),
                "search",
                null,
                List.of(
                        "I have fever & headache",
                        "Where is Dolo 650 & cost?",
                        "Cheaper substitute for Augmentin",
                        "Show nearest pharmacies"
                )
        );
    }

    private ChatResponse greetingResponse() {
        return new ChatResponse(
                "Hello! I'm the PharmaGrid Assistant. Ask me about your symptoms, where a medicine is located, its exact price and stock, or cheaper generic alternatives.",
                List.of(),
                null,
                null,
                List.of(
                        "I have fever & headache",
                        "Where is Dolo 650 & cost?",
                        "Cheaper substitute for Augmentin",
                        "Show nearest pharmacies"
                )
        );
    }

    private ChatResponse buildMedicineLookupResponse(
            List<Medicine> matchedMedicines,
            Double userLat,
            Double userLng) {

        List<MedicineCard> cards = matchedMedicines.stream()
                .limit(4)
                .map(med -> toMedicineCard(med, userLat, userLng))
                .toList();

        StringBuilder sb = new StringBuilder();
        MedicineCard primary = cards.get(0);
        sb.append("Here is live availability and pricing for **").append(primary.name()).append("**");
        if (primary.activeIngredient() != null && !primary.activeIngredient().isBlank()) {
            sb.append(" (").append(primary.activeIngredient()).append(")");
        }
        sb.append(":\n\n");

        for (MedicineCard card : cards) {
            sb.append("• **").append(card.name()).append("** — ")
                    .append(card.prescriptionRequired() ? "Rx Required" : "OTC");
            if (card.minPrice() != null) {
                sb.append(" • From ₹").append(formatPrice(card.minPrice()));
            }
            if (!card.pharmacies().isEmpty()) {
                PharmacyStockInfo top = card.pharmacies().get(0);
                sb.append(" • Available at ").append(top.pharmacyName());
                if (top.address() != null && !top.address().isBlank()) {
                    sb.append(" (").append(top.address()).append(")");
                }
                sb.append(" — ").append(top.quantity()).append(" in stock");
                if (top.distanceKm() != null) {
                    sb.append(", ").append(top.distanceKm()).append(" km away");
                }
            } else {
                sb.append(" • Currently out of stock in local inventory");
            }
            sb.append("\n");
        }

        if (primary.prescriptionRequired()) {
            sb.append("\nNote: This medicine requires a valid doctor's prescription.");
        }

        return new ChatResponse(
                sb.toString().trim(),
                cards,
                "search",
                primary.brandName() != null && !primary.brandName().isBlank() ? primary.brandName() : primary.name(),
                List.of(
                        "Cheaper substitute for " + (primary.brandName() != null ? primary.brandName() : primary.name()),
                        "Show nearest pharmacies",
                        "How do I reserve this?"
                )
        );
    }

    private ChatResponse buildSymptomResponse(
            List<SymptomRule> rules,
            List<Medicine> allMedicines,
            Double userLat,
            Double userLng) {

        StringBuilder sb = new StringBuilder();
        Set<Long> seenMedIds = new LinkedHashSet<>();
        List<MedicineCard> cards = new ArrayList<>();

        for (SymptomRule rule : rules.stream().limit(2).toList()) {
            sb.append("**").append(rule.conditionLabel()).append(":** ").append(rule.guidance()).append("\n\n");
            for (Medicine med : allMedicines) {
                if (seenMedIds.contains(med.getId())) continue;
                String haystack = (safe(med.getName()) + " " + safe(med.getBrandName()) + " " + safe(med.getActiveIngredient())).toLowerCase();
                boolean hits = rule.searchTerms().stream().anyMatch(haystack::contains);
                if (hits && cards.size() < 4) {
                    seenMedIds.add(med.getId());
                    cards.add(toMedicineCard(med, userLat, userLng));
                }
            }
        }

        if (!cards.isEmpty()) {
            sb.append("**Available options & prices nearby:**\n");
            for (MedicineCard card : cards) {
                sb.append("• ").append(card.name());
                if (card.minPrice() != null) {
                    sb.append(" — ₹").append(formatPrice(card.minPrice()));
                }
                sb.append(card.prescriptionRequired() ? " (Rx Required)" : " (OTC)");
                if (!card.pharmacies().isEmpty()) {
                    sb.append(" at ").append(card.pharmacies().get(0).pharmacyName());
                }
                sb.append("\n");
            }
        }

        sb.append("\n_Disclaimer: This is informational guidance only. Please consult a doctor or licensed pharmacist before taking any medication, especially if symptoms persist or you have existing conditions._");

        String suggestedQuery = cards.isEmpty() ? null : cards.get(0).name();
        return new ChatResponse(
                sb.toString().trim(),
                cards,
                "search",
                suggestedQuery,
                List.of("Show nearest pharmacies", "Upload a prescription", "Cheaper generic options")
        );
    }

    private ChatResponse buildGenericSubstituteResponse(
            Medicine selected,
            List<Medicine> allMedicines,
            Double userLat,
            Double userLng) {

        String ingredient = safe(selected.getActiveIngredient());
        List<Medicine> equivalents = allMedicines.stream()
                .filter(m -> !m.getId().equals(selected.getId()))
                .filter(m -> !ingredient.isBlank() && safe(m.getActiveIngredient()).equalsIgnoreCase(ingredient))
                .toList();

        List<MedicineCard> cards = new ArrayList<>();
        cards.add(toMedicineCard(selected, userLat, userLng));
        equivalents.stream().limit(3).forEach(m -> cards.add(toMedicineCard(m, userLat, userLng)));

        StringBuilder sb = new StringBuilder();
        if (equivalents.isEmpty()) {
            sb.append("**").append(selected.getName()).append("** contains **")
                    .append(ingredient.isBlank() ? "its active salt" : ingredient)
                    .append("**. No other brands with the exact same salt are listed in local inventory right now, but you can compare options in the **Compare** tab.");
        } else {
            sb.append("Bio-equivalent substitutes for **").append(selected.getName())
                    .append("** (same active ingredient: **").append(ingredient).append("**):\n\n");
            for (MedicineCard card : cards) {
                sb.append("• **").append(card.name()).append("**");
                if (card.minPrice() != null) {
                    sb.append(" — From ₹").append(formatPrice(card.minPrice()));
                }
                if (!card.pharmacies().isEmpty()) {
                    sb.append(" at ").append(card.pharmacies().get(0).pharmacyName());
                }
                sb.append("\n");
            }
        }

        return new ChatResponse(
                sb.toString().trim(),
                cards,
                "compare",
                selected.getName(),
                List.of("Show nearest pharmacies", "How do I reserve?", "Check another medicine")
        );
    }

    private ChatResponse buildNearbyPharmaciesResponse(Double userLat, Double userLng) {
        List<Pharmacy> pharmacies = pharmacyRepository.findByActiveTrue();
        if (pharmacies.isEmpty()) {
            pharmacies = pharmacyRepository.findAll();
        }

        List<Pharmacy> sorted = pharmacies.stream()
                .sorted(Comparator.comparingDouble(p -> computeDistanceKm(userLat, userLng, p.getLatitude(), p.getLongitude())))
                .limit(5)
                .toList();

        if (sorted.isEmpty()) {
            return new ChatResponse(
                    "No active pharmacies are currently registered in the database. Open the **Pharmacies** tab to browse partnered dispensaries.",
                    List.of(),
                    "pharmacies",
                    null,
                    List.of("Search Dolo 650", "Upload prescription")
            );
        }

        StringBuilder sb = new StringBuilder("Here are nearby verified pharmacies and their locations:\n\n");
        for (Pharmacy p : sorted) {
            double dist = computeDistanceKm(userLat, userLng, p.getLatitude(), p.getLongitude());
            sb.append("• **").append(p.getPharmacyName()).append("**");
            if (p.getAddress() != null && !p.getAddress().isBlank()) {
                sb.append(" — ").append(p.getAddress());
                if (p.getCity() != null && !p.getCity().isBlank()) {
                    sb.append(", ").append(p.getCity());
                }
            }
            if (userLat != null && userLng != null && p.getLatitude() != null && p.getLongitude() != null) {
                sb.append(" (").append(Math.round(dist * 100.0) / 100.0).append(" km away)");
            }
            if (p.getOpeningHours() != null && !p.getOpeningHours().isBlank()) {
                sb.append(" • Hours: ").append(p.getOpeningHours());
            }
            if (p.getPhoneNumber() != null && !p.getPhoneNumber().isBlank()) {
                sb.append(" • Tel: ").append(p.getPhoneNumber());
            }
            sb.append("\n");
        }

        return new ChatResponse(
                sb.toString().trim(),
                List.of(),
                "pharmacies",
                null,
                List.of("Where is Dolo 650?", "Price of Pantoprazole", "I have fever & headache")
        );
    }

    private MedicineCard toMedicineCard(Medicine med, Double userLat, Double userLng) {
        List<Inventory> stocks = inventoryRepository.findByMedicine_Id(med.getId());
        List<PharmacyStockInfo> pharmacyStocks = stocks.stream()
                .filter(Inventory::isAvailable)
                .filter(i -> i.getQuantity() != null && i.getQuantity() > 0)
                .filter(i -> i.getPharmacy() != null && i.getPharmacy().isActive())
                .map(i -> {
                    Pharmacy p = i.getPharmacy();
                    Double dist = (userLat != null && userLng != null && p.getLatitude() != null && p.getLongitude() != null)
                            ? Math.round(computeDistanceKm(userLat, userLng, p.getLatitude(), p.getLongitude()) * 100.0) / 100.0
                            : null;
                    return new PharmacyStockInfo(
                            p.getId(),
                            p.getPharmacyName(),
                            p.getAddress(),
                            p.getCity(),
                            p.getPhoneNumber(),
                            p.getOpeningHours(),
                            i.getPrice(),
                            i.getQuantity(),
                            dist
                    );
                })
                .sorted(Comparator
                        .comparing((PharmacyStockInfo s) -> s.distanceKm() != null ? s.distanceKm() : Double.MAX_VALUE)
                        .thenComparing(s -> s.price() != null ? s.price() : Double.MAX_VALUE))
                .limit(3)
                .toList();

        Double minPrice = pharmacyStocks.stream()
                .map(PharmacyStockInfo::price)
                .filter(Objects::nonNull)
                .min(Double::compareTo)
                .orElse(null);

        return new MedicineCard(
                med.getId(),
                med.getName(),
                med.getBrandName(),
                med.getActiveIngredient(),
                med.isPrescriptionRequired(),
                minPrice,
                pharmacyStocks
        );
    }

    private List<Medicine> findMatchingMedicines(String lowerMessage, List<Medicine> allMedicines) {
        List<Medicine> exactMatches = new ArrayList<>();
        for (Medicine m : allMedicines) {
            String name = safe(m.getName()).toLowerCase();
            String brand = safe(m.getBrandName()).toLowerCase();
            String ingredient = safe(m.getActiveIngredient()).toLowerCase();
            String firstWord = name.contains(" ") ? name.substring(0, name.indexOf(' ')) : name;

            if ((!name.isBlank() && lowerMessage.contains(name))
                    || (!brand.isBlank() && brand.length() >= 3 && lowerMessage.contains(brand))
                    || (!ingredient.isBlank() && ingredient.length() >= 4 && lowerMessage.contains(ingredient))
                    || (!firstWord.isBlank() && firstWord.length() >= 4 && lowerMessage.contains(firstWord))) {
                exactMatches.add(m);
            }
        }
        return exactMatches;
    }

    private List<Medicine> searchByTokens(String lowerMessage, List<Medicine> allMedicines) {
        String[] tokens = lowerMessage.replaceAll("[^a-z0-9\\s]", " ").split("\\s+");
        Set<String> stopWords = Set.of(
                "where", "what", "which", "when", "how", "is", "are", "the", "for", "and",
                "price", "cost", "located", "location", "medicine", "tablet", "available",
                "stock", "find", "near", "nearby", "want", "take", "have", "please", "tell", "me"
        );

        List<String> meaningful = Arrays.stream(tokens)
                .filter(t -> t.length() >= 3 && !stopWords.contains(t))
                .toList();

        if (meaningful.isEmpty()) return List.of();

        return allMedicines.stream()
                .filter(m -> {
                    String hay = (safe(m.getName()) + " " + safe(m.getBrandName()) + " " + safe(m.getActiveIngredient()) + " " + safe(m.getCategory())).toLowerCase();
                    return meaningful.stream().anyMatch(hay::contains);
                })
                .limit(4)
                .toList();
    }

    private boolean containsAny(String haystack, String... needles) {
        for (String needle : needles) {
            if (haystack.contains(needle)) return true;
        }
        return false;
    }

    private double computeDistanceKm(Double lat1, Double lon1, Double lat2, Double lon2) {
        if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
            return 9999.0;
        }
        double earthRadiusKm = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private String formatPrice(Double price) {
        if (price == null) return "0";
        return price % 1 == 0 ? String.valueOf(price.longValue()) : String.format(Locale.US, "%.2f", price);
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }

    private String buildRagSystemPrompt(
            List<Medicine> allMedicines,
            ChatResponse retrieved,
            Double userLat,
            Double userLng) {
        StringBuilder ctx = new StringBuilder();
        ctx.append("You are PharmaGrid AI Assistant, a knowledgeable, empathetic, and accurate pharmacy & health assistant.\n")
                .append("Rules:\n")
                .append("1. Answer ANY customer question clearly: symptoms, OTC vs Rx medicines, exact medicine locations, stock counts, prices (in ₹), generic equivalents, or how to use PharmaGrid.\n")
                .append("2. GROUNDING: Only quote exact prices (₹), stock quantities, pharmacy names, addresses, phone numbers, and hours from the RETRIEVED LIVE DATABASE DATA below. Never invent prices or pharmacy addresses.\n")
                .append("3. SAFETY: Never prescribe antibiotics or Rx-only medicines as self-medication. If symptoms sound serious or persistent, advise seeing a doctor. Always include a short medical disclaimer for symptom/medicine advice.\n")
                .append("4. STYLE: Keep answers concise, warm, and well-structured using short bullet points and **bold** medicine/pharmacy names.\n\n");

        if (!retrieved.medicines().isEmpty()) {
            ctx.append("=== RETRIEVED MATCHING MEDICINES & LIVE STOCK ===\n");
            for (MedicineCard card : retrieved.medicines()) {
                ctx.append("- ").append(card.name())
                        .append(" | Ingredient: ").append(safe(card.activeIngredient()))
                        .append(" | Type: ").append(card.prescriptionRequired() ? "Rx Required" : "OTC");
                if (card.minPrice() != null) {
                    ctx.append(" | Best Price: ₹").append(formatPrice(card.minPrice()));
                }
                ctx.append("\n");
                for (PharmacyStockInfo p : card.pharmacies()) {
                    ctx.append("  * Store: ").append(p.pharmacyName())
                            .append(" | Address: ").append(safe(p.address()))
                            .append(p.city() != null && !p.city().isBlank() ? ", " + p.city() : "")
                            .append(" | Price: ₹").append(formatPrice(p.price()))
                            .append(" | Stock: ").append(p.quantity())
                            .append(p.distanceKm() != null ? " | Distance: " + p.distanceKm() + " km" : "")
                            .append(p.openingHours() != null ? " | Hours: " + p.openingHours() : "")
                            .append(p.phone() != null ? " | Tel: " + p.phone() : "")
                            .append("\n");
                }
            }
            ctx.append("\n");
        }

        List<Pharmacy> pharmacies = pharmacyRepository.findByActiveTrue();
        if (pharmacies.isEmpty()) pharmacies = pharmacyRepository.findAll();
        if (!pharmacies.isEmpty()) {
            ctx.append("=== ACTIVE PHARMACY LOCATIONS ===\n");
            pharmacies.stream()
                    .sorted(Comparator.comparingDouble(p -> computeDistanceKm(userLat, userLng, p.getLatitude(), p.getLongitude())))
                    .limit(6)
                    .forEach(p -> {
                        ctx.append("- ").append(p.getPharmacyName())
                                .append(" | ").append(safe(p.getAddress()))
                                .append(p.getCity() != null ? ", " + p.getCity() : "")
                                .append(p.getOpeningHours() != null ? " | Hours: " + p.getOpeningHours() : "")
                                .append(p.getPhoneNumber() != null ? " | Tel: " + p.getPhoneNumber() : "");
                        if (userLat != null && userLng != null && p.getLatitude() != null && p.getLongitude() != null) {
                            double d = computeDistanceKm(userLat, userLng, p.getLatitude(), p.getLongitude());
                            ctx.append(" | Distance: ").append(Math.round(d * 100.0) / 100.0).append(" km");
                        }
                        ctx.append("\n");
                    });
            ctx.append("\n");
        }

        if (!allMedicines.isEmpty()) {
            ctx.append("=== CATALOG SUMMARY ===\n");
            allMedicines.stream().limit(25).forEach(m ->
                    ctx.append("- ").append(m.getName())
                            .append(" (").append(safe(m.getActiveIngredient())).append(")")
                            .append(" [").append(m.isPrescriptionRequired() ? "Rx" : "OTC").append("]")
                            .append(m.getCategory() != null ? " - " + m.getCategory() : "")
                            .append("\n")
            );
        }

        return ctx.toString();
    }
}
