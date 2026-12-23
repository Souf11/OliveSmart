package com.olivesmart.analytics.rest;

import com.olivesmart.analytics.dto.IrrigationStats;
import com.olivesmart.analytics.dto.Overview;
import com.olivesmart.analytics.graphql.AnalyticsQueryResolver;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * API REST de demonstration du service d'analytique.
 *
 * <p>Elle expose en JSON la meme vue d'ensemble que le resolver GraphQL ainsi
 * qu'un endpoint de sante. Elle est exposee derriere la gateway sous le prefixe
 * {@code /api/analytics/**}.</p>
 */
@RestController
@RequestMapping("/api/analytics")
@Tag(name = "Analytics", description = "Agregations OliveSmart (modeles, statistiques, vue d'ensemble)")
public class AnalyticsRestController {

    private final AnalyticsQueryResolver resolver;

    public AnalyticsRestController(AnalyticsQueryResolver resolver) {
        this.resolver = resolver;
    }

    @GetMapping("/overview")
    @Operation(summary = "Vue d'ensemble analytique",
            description = "Combine le modele selectionne, le nombre d'enregistrements meteo, "
                    + "le nombre de predictions et le catalogue de modeles.")
    @ApiResponse(responseCode = "200", description = "Vue d'ensemble renvoyee avec succes")
    public Overview overview() {
        return resolver.overview();
    }

    @GetMapping("/irrigation")
    @Operation(summary = "Statistiques d'irrigation par exploitation et globales")
    public IrrigationStats irrigationStats(@RequestParam(required = false) Long farmerId) {
        return resolver.computeIrrigationStats(farmerId);
    }

    @GetMapping("/health")
    @Operation(summary = "Etat du service", description = "Renvoie un statut simple de disponibilite.")
    @ApiResponse(responseCode = "200", description = "Le service est disponible")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
