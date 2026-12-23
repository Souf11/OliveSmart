package com.olivesmart.catalog.client;

import com.olivesmart.catalog.dto.ModelDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

/**
 * Client WebClient (webflux) vers le service Python "ml-model-service" (FastAPI).
 *
 * <p>Endpoints consommes :
 * <ul>
 *   <li>GET /health  : etat du service Python</li>
 *   <li>GET /models  : liste {name, family, selected}</li>
 *   <li>GET /metrics : contenu de run.json (selected, test, validation, interval_radius)</li>
 * </ul>
 */
@Component
public class MlModelClient {

    private final WebClient webClient;

    public MlModelClient(@Value("${olivesmart.ml-model.url:http://localhost:8000}") String baseUrl) {
        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    /** Liste des modeles disponibles (GET /models). */
    public List<ModelDto> models() {
        return webClient.get()
                .uri("/models")
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<List<ModelDto>>() {
                })
                .block();
    }

    /** Metriques brutes run.json (GET /metrics). */
    public Map<String, Object> metrics() {
        return webClient.get()
                .uri("/metrics")
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .block();
    }

    /** Etat du service Python (GET /health). */
    public Map<String, Object> health() {
        return webClient.get()
                .uri("/health")
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .block();
    }
}
