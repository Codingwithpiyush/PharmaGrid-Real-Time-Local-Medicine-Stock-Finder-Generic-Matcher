package com.pharmagrid.pharmagrid.controller;

import com.pharmagrid.pharmagrid.entity.User;
import com.pharmagrid.pharmagrid.repository.UserRepository;
import com.pharmagrid.pharmagrid.security.JwtService;
import com.pharmagrid.pharmagrid.service.GoogleAuthService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"})
public class AuthController {

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final GoogleAuthService googleAuthService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthController(
            JwtService jwtService,
            UserRepository userRepository,
            GoogleAuthService googleAuthService) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.googleAuthService = googleAuthService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String fullName = request.get("fullName");
        String email = request.get("email");
        String mobileNumber = request.get("mobileNumber");
        String password = request.get("password");
        String roleStr = request.get("role");

        if (fullName == null || fullName.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Full name is required"));
        }
        if ((email == null || email.isBlank()) && (mobileNumber == null || mobileNumber.isBlank())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Either email or mobile number is required"));
        }
        if (password == null || password.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters long"));
        }

        if (email != null && !email.isBlank()) {
            if (userRepository.existsByEmail(email.trim().toLowerCase())) {
                return ResponseEntity.badRequest().body(Map.of("error", "An account with this email already exists"));
            }
        }

        if (mobileNumber != null && !mobileNumber.isBlank()) {
            String cleanMobile = mobileNumber.replaceAll("[^0-9+]", "");
            if (userRepository.existsByMobileNumber(cleanMobile)) {
                return ResponseEntity.badRequest().body(Map.of("error", "An account with this mobile number already exists"));
            }
        }

        User.Role role = User.Role.PATIENT;
        if (roleStr != null) {
            try {
                role = User.Role.valueOf(roleStr.toUpperCase());
            } catch (IllegalArgumentException ignored) {
            }
        }

        User user = new User();
        user.setFullName(fullName.trim());
        if (email != null && !email.isBlank()) {
            user.setEmail(email.trim().toLowerCase());
        }
        if (mobileNumber != null && !mobileNumber.isBlank()) {
            user.setMobileNumber(mobileNumber.replaceAll("[^0-9+]", ""));
        }
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setEnabled(true);

        User savedUser = userRepository.save(user);
        String token = jwtService.generateToken(savedUser.getId().toString(), savedUser.getRole().name());

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "success", true,
                "message", "Account registered successfully",
                "token", token,
                "user", Map.of(
                        "id", savedUser.getId(),
                        "fullName", savedUser.getFullName(),
                        "email", savedUser.getEmail() != null ? savedUser.getEmail() : "",
                        "mobileNumber", savedUser.getMobileNumber() != null ? savedUser.getMobileNumber() : "",
                        "role", savedUser.getRole().name()
                )
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String identifier = request.get("identifier");
        String email = request.get("email");
        String mobile = request.get("mobile");
        String password = request.get("password");

        String loginKey = identifier != null && !identifier.isBlank() ? identifier
                : (email != null && !email.isBlank() ? email : mobile);

        if (loginKey == null || loginKey.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email/Mobile and password are required"));
        }

        loginKey = loginKey.trim();

        Optional<User> userOpt = loginKey.contains("@")
                ? userRepository.findByEmail(loginKey.toLowerCase())
                : userRepository.findByMobileNumber(loginKey.replaceAll("[^0-9+]", ""));

        if (userOpt.isEmpty()) {
            // Also try by mobile if it didn't find by email
            userOpt = userRepository.findByMobileNumber(loginKey.replaceAll("[^0-9+]", ""));
        }

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "No account found with these credentials"));
        }

        User user = userOpt.get();

        if (user.getPassword() != null && !passwordEncoder.matches(password, user.getPassword())) {
            // Fallback check if stored password is plain text
            if (!password.equals(user.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid password. Please check and try again."));
            }
        }

        if (!user.isEnabled()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "This account has been disabled. Please contact support."));
        }

        String token = jwtService.generateToken(user.getId().toString(), user.getRole().name());

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Login successful",
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "fullName", user.getFullName(),
                        "email", user.getEmail() != null ? user.getEmail() : "",
                        "mobileNumber", user.getMobileNumber() != null ? user.getMobileNumber() : "",
                        "role", user.getRole().name()
                )
        ));
    }

    @PostMapping("/google")
    public ResponseEntity<?> loginWithGoogle(@RequestBody Map<String, String> request) {
        String accessToken = request.get("accessToken");
        try {
            GoogleAuthService.GoogleProfile profile = googleAuthService.verifyAccessToken(accessToken);

            User user = userRepository.findByEmail(profile.email()).orElseGet(() -> {
                User newUser = new User();
                newUser.setEmail(profile.email());
                newUser.setFullName(profile.fullName());
                newUser.setRole(User.Role.PATIENT);
                newUser.setEnabled(true);
                return userRepository.save(newUser);
            });

            if (!user.isEnabled()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "This account has been disabled. Please contact support."));
            }

            String token = jwtService.generateToken(user.getId().toString(), user.getRole().name());

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Google login successful",
                    "token", token,
                    "user", Map.of(
                            "id", user.getId(),
                            "fullName", user.getFullName(),
                            "email", user.getEmail() != null ? user.getEmail() : "",
                            "mobileNumber", user.getMobileNumber() != null ? user.getMobileNumber() : "",
                            "role", user.getRole().name()
                    )
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", ex.getMessage()));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not authenticated"));
        }

        try {
            Long userId = Long.parseLong(authentication.getName());
            return userRepository.findById(userId)
                    .map(user -> ResponseEntity.ok(Map.of(
                            "id", user.getId(),
                            "fullName", user.getFullName(),
                            "email", user.getEmail() != null ? user.getEmail() : "",
                            "mobileNumber", user.getMobileNumber() != null ? user.getMobileNumber() : "",
                            "role", user.getRole().name()
                    )))
                    .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found")));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid user ID"));
        }
    }

    @PostMapping("/token")
    public ResponseEntity<?> generateToken(@RequestBody Map<String, String> request) {
        String userId = request.get("userId");
        String role = request.get("role");

        if (userId == null || userId.isBlank() || role == null || role.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "User ID and role are required"));
        }

        return userRepository.findById(Long.parseLong(userId))
                .map(user -> {
                    String token = jwtService.generateToken(user.getId().toString(), user.getRole().name());
                    return ResponseEntity.ok(Map.of("token", token));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found")));
    }
}
