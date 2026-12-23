package com.olivesmart.analytics.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.olivesmart.analytics.dto.Model;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * Client WebClient vers le ml-model-service (Python / FastAPI).
 *
 * <p>L'URL de base est injectee depuis le bean {@code mlModelWebClient}
 * (propriete {@code olivesmart.ml-model.url}). Ce client est utilise pour
 * recuperer le catalogue de modeles ({@code GET /models}) et le contenu complet
 * de run.json ({@code GET /metrics}).</p>
 */
@Component
public class MlModelClient {

    private final WebClient mlModelWebClient;

    public MlModelClient(WebClient mlModelWebClient) {
        this.mlModelWebClient = mlModelWebClient;
    }

    /** Catalogue des modeles exposes par le service Python ({@code GET /models}). */
    public Mono<List<Model>> models() {
        return mlModelWebClient.get()
                .uri("/models")
                .retrieve()
                .bodyToFlux(Model.class)
                .collectList();
    }

    /**
     * Contenu de run.json renvoye par {@code GET /metrics}
     * (champs : selected, test, validation, interval_radius).
     */
    public Mono<JsonNode> metricsJson() {
        return mlModelWebClient.get()
                .uri("/metrics")
                .retrieve()
                .bodyToMono(JsonNode.class);
    }
}
