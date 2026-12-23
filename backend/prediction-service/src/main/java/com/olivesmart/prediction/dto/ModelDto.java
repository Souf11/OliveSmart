package com.olivesmart.prediction.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Description d'un modèle (métadonnées + métriques), exposée par ml-model-service
 * ({@code /models}) et par data-service ({@code /api/data/models}).
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ModelDto(
        String name,
        String family,
        Boolean selected,
        Double mae,
        Double rmse,
        Double r2,
        Double wape,
        Double bias) {
}
