package com.olivesmart.catalog.resource;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Ressource JAX-RS exposant les métadonnées de la zone géographique étudiée (Marrakech)
 * et le contrôle de domaine d'application du modèle Deep Learning.
 */
@Component
@Path("/api/catalog/zone")
@Produces(MediaType.APPLICATION_JSON)
public class ZoneCatalogResource {

    private static final double CENTER_LAT = 31.6295;
    private static final double CENTER_LON = -7.9811;
    private static final double RADIUS_KM = 30.0;

    @GET
    public Map<String, Object> getStudiedZone() {
        Map<String, Object> zone = new LinkedHashMap<>();
        zone.put("zoneName", "Marrakech - Haouz (Zone d'entraînement OliveSmart)");
        zone.put("centerLat", CENTER_LAT);
        zone.put("centerLon", CENTER_LON);
        zone.put("radiusKm", RADIUS_KM);
        zone.put("crop", "Olea europaea (Olivier)");
        zone.put("targetUnit", "mm/jour (FAO-56 net irrigation)");
        zone.put("generalizationWarning",
                "Attention : le modèle ne doit pas être utilisé pour prédire les besoins d'une autre "
                        + "localisation sans validation préalable de sa capacité de généralisation.");
        return zone;
    }

    @GET
    @Path("/check")
    public Map<String, Object> checkPoint(@QueryParam("lat") double lat, @QueryParam("lon") double lon) {
        double distKm = Math.round(haversineKm(CENTER_LAT, CENTER_LON, lat, lon) * 100.0) / 100.0;
        boolean inside = distKm <= RADIUS_KM;
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("latitude", lat);
        res.put("longitude", lon);
        res.put("distanceKm", distKm);
        res.put("inStudiedZone", inside);
        res.put("radiusKm", RADIUS_KM);
        return res;
    }

    private double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return 6371.0 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
