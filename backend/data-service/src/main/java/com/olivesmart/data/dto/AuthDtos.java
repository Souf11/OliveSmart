package com.olivesmart.data.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Le nom complet est obligatoire") String fullName,
            @NotBlank @Email(message = "Email invalide") String email,
            @NotBlank @Size(min = 6, message = "Mot de passe : 6 caractères minimum") String password,
            String phone,
            String region
    ) {
    }

    public record LoginRequest(
            @NotBlank @Email(message = "Email invalide") String email,
            @NotBlank String password
    ) {
    }

    public record FarmerProfile(
            Long id,
            String fullName,
            String email,
            String phone,
            String region,
            String role
    ) {
    }

    public record AuthResponse(
            String token,
            FarmerProfile farmer
    ) {
    }
}
