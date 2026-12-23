package com.olivesmart.data.dto;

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
