package com.olivesmart.data.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.olivesmart.data.config.ResourceNotFoundException;
import com.olivesmart.data.dto.AuthDtos.AuthResponse;
import com.olivesmart.data.dto.AuthDtos.FarmerProfile;
import com.olivesmart.data.dto.AuthDtos.LoginRequest;
import com.olivesmart.data.dto.AuthDtos.RegisterRequest;
import com.olivesmart.data.entity.Farmer;
import com.olivesmart.data.repository.FarmerRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AuthService {

    private static final long TOKEN_TTL_SECONDS = 86400 * 7; // 7 jours

    private final FarmerRepository farmerRepository;
    private final ObjectMapper objectMapper;
    private final String jwtSecret;

    public AuthService(FarmerRepository farmerRepository,
                       ObjectMapper objectMapper,
                       @Value("${olivesmart.auth.secret:olivesmart-marrakech-secret-key-2026}") String jwtSecret) {
        this.farmerRepository = farmerRepository;
        this.objectMapper = objectMapper;
        this.jwtSecret = jwtSecret;
    }

    public AuthResponse register(RegisterRequest req) {
        if (farmerRepository.existsByEmailIgnoreCase(req.email().trim())) {
            throw new IllegalArgumentException("Un compte agriculteur existe déjà avec cet email.");
        }
        Farmer farmer = new Farmer();
        farmer.setFullName(req.fullName().trim());
        farmer.setEmail(req.email().trim().toLowerCase());
        farmer.setPasswordHash(hashPassword(req.password()));
        farmer.setPhone(req.phone());
        farmer.setRegion(req.region() != null && !req.region().isBlank() ? req.region() : "Marrakech-Safi");
        farmer.setRole("USER");
        farmer.setCreatedAt(LocalDateTime.now());
        Farmer saved = farmerRepository.save(farmer);
        return new AuthResponse(generateToken(saved), toProfile(saved));
    }

    public AuthResponse login(LoginRequest req) {
        Farmer farmer = farmerRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new IllegalArgumentException("Email ou mot de passe incorrect."));
        if (!farmer.getPasswordHash().equals(hashPassword(req.password()))) {
            throw new IllegalArgumentException("Email ou mot de passe incorrect.");
        }
        return new AuthResponse(generateToken(farmer), toProfile(farmer));
    }

    public FarmerProfile me(String authorizationHeader) {
        Long farmerId = extractFarmerId(authorizationHeader);
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Agriculteur introuvable : " + farmerId));
        return toProfile(farmer);
    }

    public Long extractFarmerId(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Authentification requise (jeton Bearer manquant).");
        }
        String token = authorizationHeader.substring(7).trim();
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            throw new IllegalArgumentException("Jeton d'authentification invalide.");
        }
        String expectedSig = sign(parts[0] + "." + parts[1]);
        if (!MessageDigest.isEqual(expectedSig.getBytes(StandardCharsets.UTF_8),
                parts[2].getBytes(StandardCharsets.UTF_8))) {
            throw new IllegalArgumentException("Signature du jeton invalide.");
        }
        try {
            byte[] payloadBytes = Base64.getUrlDecoder().decode(parts[1]);
            JsonNode payload = objectMapper.readTree(payloadBytes);
            long exp = payload.path("exp").asLong(0);
            if (Instant.now().getEpochSecond() > exp) {
                throw new IllegalArgumentException("Session expirée. Veuillez vous reconnecter.");
            }
            return payload.path("sub").asLong();
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Jeton illisible.");
        }
    }

    public String hashPassword(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(("olivesmart::" + raw).getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponible", e);
        }
    }

    private String generateToken(Farmer farmer) {
        try {
            Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sub", farmer.getId());
            payload.put("email", farmer.getEmail());
            payload.put("name", farmer.getFullName());
            payload.put("role", farmer.getRole());
            payload.put("exp", Instant.now().getEpochSecond() + TOKEN_TTL_SECONDS);

            String h = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(objectMapper.writeValueAsBytes(header));
            String p = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(objectMapper.writeValueAsBytes(payload));
            String sig = sign(h + "." + p);
            return h + "." + p + "." + sig;
        } catch (Exception e) {
            throw new IllegalStateException("Erreur de génération du jeton", e);
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Erreur signature HMAC", e);
        }
    }

    private FarmerProfile toProfile(Farmer farmer) {
        return new FarmerProfile(
                farmer.getId(),
                farmer.getFullName(),
                farmer.getEmail(),
                farmer.getPhone(),
                farmer.getRegion(),
                farmer.getRole()
        );
    }
}
