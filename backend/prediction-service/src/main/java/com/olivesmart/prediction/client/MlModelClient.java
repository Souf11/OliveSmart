package com.olivesmart.prediction.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.olivesmart.prediction.dto.MlPredictRequest;
import com.olivesmart.prediction.dto.MlPredictResponse;
import com.olivesmart.prediction.dto.ModelDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.List;

/**
 * Client réactif ({@link WebClient}) vers le service Python ml-model-service
 * (FastAPI, port 8000).
 *
 * <p>L'URL de base provient de la propriété {@code olivesmart.ml-model.url}
 * (alimentée par la variable d'environnement {@code ML_MODEL_URL}).</p>
 */
@Component
public class MlModelClient {

    /** Délai maximal d'attente d'une réponse du service Python. */
    private static final Duration TIMEOUT = Duration.ofSeconds(20);

    private final WebClient webClient;

    public MlModelClient(WebClient.Builder webClientBuilder,
                         @Value("${olivesmart.ml-model.url}") String baseUrl) {
        this.webClient = webClientBuilder.baseUrl(baseUrl).build();
    }

    /** {@code GET /health} — état de santé du service de modèles. */
    public JsonNode health() {
        return webClient.get()
                .uri("/health")
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block(TIMEOUT);
    }

    /** {@code GET /models} — modèles disponibles avec leurs métriques. */
    public List<ModelDto> models() {
        List<ModelDto> models = webClient.get()
                .uri("/models")
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<List<ModelDto>>() {
                })
                .block(TIMEOUT);
        return models != null ? models : List.of();
    }

    /** {@code GET /metrics} — métriques techniques du service de modèles. */
    public JsonNode metrics() {
        return webClient.get()
                .uri("/metrics")
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block(TIMEOUT);
    }

    /** {@code POST /predict} — inférence du besoin net d'irrigation. */
    public MlPredictResponse predict(MlPredictRequest request) {
        return webClient.post()
                .uri("/predict")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToMono(MlPredictResponse.class)
                .block(TIMEOUT);
    }
}
