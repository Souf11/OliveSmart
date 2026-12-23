package com.olivesmart.prediction.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

/**
 * Réponse de ml-model-service ({@code POST /predict}).
 * Les clés du service Python sont en snake_case : on les mappe explicitement.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record MlPredictResponse(
        String date,
        String model,
        @JsonProperty("mm_per_day_net") Double mmPerDayNet,
        @JsonProperty("fao56_mm_per_day_net") Double fao56MmPerDayNet,
        @JsonProperty("orchard_in_training_domain") Boolean orchardInTrainingDomain,
        @JsonProperty("empirical_interval_90_mm") List<Double> empiricalInterval90Mm) {
}
