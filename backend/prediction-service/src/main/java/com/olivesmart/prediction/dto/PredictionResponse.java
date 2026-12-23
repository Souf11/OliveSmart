package com.olivesmart.prediction.dto;

/**
 * Réponse complète renvoyée par {@code POST /api/predict}.
 */
public record PredictionResponse(
        Double mmPerDayNet,
        Double fao56MmPerDayNet,
        String model,
        String date,
        Double intervalLow,
        Double intervalHigh,
        Boolean inTrainingDomain,
        String strategyUsed,
        String family,
        Long parcelleId,
        String parcelleName,
        Double areaHectares,
        Double waterVolumeM3PerDay,
        Double litersPerTreePerDay,
        Double latitude,
        Double longitude,
        Double distanceFromCenterKm,
        String zoneName) {
}
