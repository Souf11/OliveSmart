package com.olivesmart.prediction.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

/**
 * Corps envoyé à ml-model-service ({@code POST /predict}).
 * Les clés JSON attendues par le service Python sont {@code history}, {@code kc},
 * {@code initial} et {@code model}.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record MlPredictRequest(
        List<WeatherRecordDto> history,
        Double kc,
        Double initial,
        String model) {
}
