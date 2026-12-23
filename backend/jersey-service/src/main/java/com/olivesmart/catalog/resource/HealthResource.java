package com.olivesmart.catalog.resource;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Ressource JAX-RS de sante du catalogue.
 * GET /api/catalog/health -> {"status":"UP"}
 */
@Component
@Path("/api/catalog/health")
@Produces(MediaType.APPLICATION_JSON)
public class HealthResource {

    @GET
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
