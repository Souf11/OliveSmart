package com.olivesmart.prediction.dto;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

/**
 * Corps de la requête {@code POST /api/predict}.
 */
public record PredictionRequest(
        String model,
        @Positive Double kc,
        @PositiveOrZero Double initial,
        @Positive Integer days,
        Long parcelleId,
        Long farmerId,
        Double latitude,
        Double longitude,
        @Positive Double areaHectares,
        Integer treeCount) {
}
