package com.olivesmart.data.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ParcelleDto(
        Long id,
        Long farmerId,
        @NotBlank(message = "Le nom de l'exploitation est obligatoire") String name,
        String locationName,
        @NotNull(message = "La latitude est obligatoire") Double latitude,
        @NotNull(message = "La longitude est obligatoire") Double longitude,
        @NotNull @Positive(message = "La superficie doit être positive") Double areaHectares,
        String oliveVariety,
        Integer treeCount,
        String irrigationSystem,
        @Positive Double orchardKc,
        Boolean inStudiedZone,
        Double distanceFromCenterKm
) {
}
