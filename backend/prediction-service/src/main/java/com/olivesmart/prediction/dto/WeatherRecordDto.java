package com.olivesmart.prediction.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Une journée de météo normalisée, telle que consommée par ml-model-service.
 *
 * @param date     date ISO de la journée (ex. "2024-06-01")
 * @param tmin     température minimale (°C)
 * @param tmax     température maximale (°C)
 * @param dew      point de rosée (°C)
 * @param wind     vent à 2 m (m/s)
 * @param solar    rayonnement solaire (MJ/m²/j)
 * @param rain     précipitations (mm)
 * @param pressure pression de surface (kPa)
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record WeatherRecordDto(
        String date,
        Double tmin,
        Double tmax,
        Double dew,
        Double wind,
        Double solar,
        Double rain,
        Double pressure) {
}
