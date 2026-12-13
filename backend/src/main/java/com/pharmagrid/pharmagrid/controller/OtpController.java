package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.entity.OtpVerification;
import com.pharmagrid.pharmagrid.entity.User;
import com.pharmagrid.pharmagrid.repository.OtpVerificationRepository;
import com.pharmagrid.pharmagrid.repository.UserRepository;
import com.pharmagrid.pharmagrid.security.JwtService;
import com.pharmagrid.pharmagrid.service.EmailOtpService;
import com.pharmagrid.pharmagrid.service.TwilioSmsService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.function.Consumer;
import java.util.function.Supplier;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth/otp")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"})
public class OtpController {

    private static final int MAX_VERIFY_ATTEMPTS = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 45;
    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private final OtpVerificationRepository otpVerificationRepository;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final TwilioSmsService twilioSmsService;
    private final EmailOtpService emailOtpService;
    private final SecureRandom secureRandom = new SecureRandom();
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public OtpController(
            OtpVerificationRepository otpVerificationRepository,
            UserRepository userRepository,
            JwtService jwtService,
            TwilioSmsService twilioSmsService,
            EmailOtpService emailOtpService) {
        this.otpVerificationRepository = otpVerificationRepository;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.twilioSmsService = twilioSmsService;
        this.emailOtpService = emailOtpService;
    }

    @PostMapping("/send")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> request) {
        String rawMobile = request.get("mobile");
        if (rawMobile == null || rawMobile.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Mobile number is required"));
        }

        String mobile = normalizeMobile(rawMobile);
        if (!mobile.matches("\\+[1-9]\\d{9,14}")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Enter a valid 10-digit mobile number"));
        }

        return issueOtp(
                mobile,
                otp -> twilioSmsService.sendOtp(mobile, otp),
                Map.of("success", true, "message", "OTP sent successfully to " + mobile, "mobile", mobile)
        );
    }

    @PostMapping("/verify")
    @Transactional
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> request) {
        String rawMobile = request.get("mobile");
        String otp = request.get("otp");
        String fullName = request.get("fullName");

        if (rawMobile == null || otp == null || otp.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Mobile number and OTP are required"));
        }

        String mobile = normalizeMobile(rawMobile);
        return verifyIdentifierOtp(
                mobile,
                otp,
                fullName,
                () -> userRepository.findByMobileNumber(mobile).orElseGet(() -> {
                    User newUser = new User();
                    newUser.setMobileNumber(mobile);
                    String nameSuffix = mobile.length() >= 4 ? mobile.substring(mobile.length() - 4) : mobile;
                    newUser.setFullName(fullName != null && !fullName.isBlank() ? fullName.trim() : "User " + nameSuffix);
                    newUser.setRole(User.Role.PATIENT);
                    newUser.setEnabled(true);
                    return userRepository.save(newUser);
                })
        );
    }

    @PostMapping("/email/send")
    public ResponseEntity<?> sendEmailOtp(@RequestBody Map<String, String> request) {
        String rawEmail = request.get("email");
        if (rawEmail == null || rawEmail.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email address is required"));
        }

        String email = rawEmail.trim().toLowerCase();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Enter a valid email address"));
        }

        return issueOtp(
                email,
                otp -> emailOtpService.sendOtp(email, otp),
                Map.of("success", true, "message", "OTP sent successfully to " + email, "email", email)
        );
    }

    @PostMapping("/email/verify")
    @Transactional
    public ResponseEntity<?> verifyEmailOtp(@RequestBody Map<String, String> request) {
        String rawEmail = request.get("email");
        String otp = request.get("otp");
        String fullName = request.get("fullName");

        if (rawEmail == null || otp == null || otp.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email address and OTP are required"));
        }

        String email = rawEmail.trim().toLowerCase();
        return verifyIdentifierOtp(
                email,
                otp,
                fullName,
                () -> userRepository.findByEmail(email).orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(email);
                    String defaultName = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;
                    newUser.setFullName(fullName != null && !fullName.isBlank() ? fullName.trim() : defaultName);
                    newUser.setRole(User.Role.PATIENT);
                    newUser.setEnabled(true);
                    return userRepository.save(newUser);
                })
        );
    }

    private ResponseEntity<?> issueOtp(
            String identifier,
            Consumer<String> dispatcher,
            Map<String, Object> successPayload) {
        Optional<OtpVerification> latestOpt =
                otpVerificationRepository.findTopByIdentifierOrderByCreatedAtDesc(identifier);
        if (latestOpt.isPresent()) {
            OtpVerification latest = latestOpt.get();
            if (!latest.isVerified()
                    && latest.getCreatedAt().isAfter(LocalDateTime.now().minusSeconds(RESEND_COOLDOWN_SECONDS))) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body(Map.of("error", "Please wait before requesting a new verification code."));
            }
        }

        String otp = String.format("%06d", secureRandom.nextInt(1000000));

        try {
            dispatcher.accept(otp);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("error", ex.getMessage()));
        }

        OtpVerification record = new OtpVerification();
        record.setIdentifier(identifier);
        record.setOtpHash(passwordEncoder.encode(otp));
        record.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        record.setVerified(false);
        record.setAttempts(0);
        record.setCreatedAt(LocalDateTime.now());

        otpVerificationRepository.save(record);

        return ResponseEntity.ok(successPayload);
    }

    private ResponseEntity<?> verifyIdentifierOtp(
            String identifier,
            String otp,
            String fullName,
            Supplier<User> userSupplier) {
        Optional<OtpVerification> recordOpt =
                otpVerificationRepository.findTopByIdentifierOrderByCreatedAtDesc(identifier);

        if (recordOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "No OTP was requested for " + identifier));
        }

        OtpVerification record = recordOpt.get();

        if (record.isVerified()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "OTP has already been verified. Please request a new code."));
        }

        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "OTP has expired. Please request a new code."));
        }

        if (record.getAttempts() >= MAX_VERIFY_ATTEMPTS) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Too many invalid attempts. Please request a new verification code."));
        }

        if (!passwordEncoder.matches(otp.trim(), record.getOtpHash())) {
            record.setAttempts(record.getAttempts() + 1);
            otpVerificationRepository.save(record);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Invalid verification code. Please check and try again."));
        }

        record.setVerified(true);
        otpVerificationRepository.save(record);

        User user = userSupplier.get();
        if (fullName != null && !fullName.isBlank() && !fullName.trim().equals(user.getFullName())) {
            user.setFullName(fullName.trim());
            user = userRepository.save(user);
        }

        String token = jwtService.generateToken(user.getId().toString(), user.getRole().name());

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Verification successful",
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "fullName", user.getFullName(),
                        "mobileNumber", user.getMobileNumber() != null ? user.getMobileNumber() : "",
                        "email", user.getEmail() != null ? user.getEmail() : "",
                        "role", user.getRole().name()
                )
        ));
    }

    private String normalizeMobile(String rawMobile) {
        String cleaned = rawMobile.replaceAll("[^0-9+]", "");
        if (!cleaned.startsWith("+") && cleaned.matches("\\d{10}")) {
            return "+91" + cleaned;
        }
        return cleaned;
    }
}
