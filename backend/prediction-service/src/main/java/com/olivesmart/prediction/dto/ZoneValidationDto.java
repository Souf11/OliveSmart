package com.olivesmart.prediction.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ZoneValidationDto(
        boolean inStudiedZone,
        double distanceKm,
        String zoneName,
        double centerLat,
        double centerLon,
        double radiusKm,
        String message,
        String generalizationWarning
) {
}
