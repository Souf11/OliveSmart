package com.olivesmart.prediction.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Prédiction persistée par data-service ({@code POST /api/data/predictions}).
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record PredictionRecordDto(
        Long id,
        String createdAt,
        String model,
        Double mmPerDayNet,
        Double fao56MmPerDayNet,
        Double orchardKc,
        Double depletionStart,
        Double intervalLow,
        Double intervalHigh,
        Boolean inTrainingDomain,
        String requestedBy,
        Long farmerId,
        Long parcelleId,
        String parcelleName,
        Double latitude,
        Double longitude,
        Double areaHectares,
        Double waterVolumeM3PerDay,
        Double litersPerTreePerDay,
        Double distanceFromCenterKm) {
}
