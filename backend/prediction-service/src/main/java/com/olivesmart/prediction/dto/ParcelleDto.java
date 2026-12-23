package com.olivesmart.prediction.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ParcelleDto(
        Long id,
        Long farmerId,
        String name,
        String locationName,
        Double latitude,
        Double longitude,
        Double areaHectares,
        String oliveVariety,
        Integer treeCount,
        String irrigationSystem,
        Double orchardKc,
        Boolean inStudiedZone,
        Double distanceFromCenterKm
) {
}
