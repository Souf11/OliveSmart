package com.olivesmart.prediction.dto;

/**
 * Représentation normalisée d'une erreur d'API renvoyée par le {@code @RestControllerAdvice}.
 */
public record ApiError(
        String timestamp,
        int status,
        String error,
        String message,
        String path) {
}
