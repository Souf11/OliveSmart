package com.olivesmart.data.service;

import com.olivesmart.data.dto.ZoneValidationDto;
import org.springframework.stereotype.Service;

/**
 * Service de validation géographique de la zone étudiée (Marrakech - Haouz).
 * Le modèle Deep Learning OliveSmart a été entraîné uniquement sur cette zone ;
 * toute localisation extérieure nécessite une validation préalable de sa capacité
 * de généralisation avant utilisation.
 */
@Service
public class ZoneValidationService {

    public static final String ZONE_NAME = "Marrakech - Haouz (Zone d'entraînement OliveSmart)";
    public static final double CENTER_LAT = 31.6295;
    public static final double CENTER_LON = -7.9811;
    public static final double RADIUS_KM = 30.0;
    public static final String GENERALIZATION_WARNING =
            "Attention : le modèle ne doit pas être utilisé pour prédire les besoins d'une autre localisation "
                    + "sans validation préalable de sa capacité de généralisation.";

    private static final double EARTH_RADIUS_KM = 6371.0;

    public ZoneValidationDto validate(double lat, double lon) {
        double distanceKm = Math.round(haversineKm(CENTER_LAT, CENTER_LON, lat, lon) * 100.0) / 100.0;
        boolean inZone = distanceKm <= RADIUS_KM;
        String message = inZone
                ? String.format("Localisation validée dans la zone étudiée de Marrakech (à %.2f km du centre).", distanceKm)
                : String.format("Localisation hors zone étudiée (%.2f km > %.0f km). Prédiction bloquée.", distanceKm, RADIUS_KM);
        return new ZoneValidationDto(
                inZone,
                distanceKm,
                ZONE_NAME,
                CENTER_LAT,
                CENTER_LON,
                RADIUS_KM,
                message,
                GENERALIZATION_WARNING
        );
    }

    public ZoneValidationDto zoneInfo() {
        return new ZoneValidationDto(
                true,
                0.0,
                ZONE_NAME,
                CENTER_LAT,
                CENTER_LON,
                RADIUS_KM,
                "Zone géographique de référence sur laquelle le modèle OliveSmart a été entraîné.",
                GENERALIZATION_WARNING
        );
    }

    private double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return EARTH_RADIUS_KM * c;
    }
}
