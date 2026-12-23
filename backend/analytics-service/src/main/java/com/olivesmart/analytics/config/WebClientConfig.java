package com.olivesmart.analytics.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * Configuration du ou des clients HTTP reactifs (WebClient).
 *
 * <p>Un WebClient dedie pointe vers le ml-model-service (Python). L'URL de base
 * provient de la propriete {@code olivesmart.ml-model.url} (elle-meme alimentee
 * par la variable d'environnement {@code ML_MODEL_URL}).</p>
 */
@Configuration
public class WebClientConfig {

    @Bean
    public WebClient mlModelWebClient(WebClient.Builder builder,
                                      @Value("${olivesmart.ml-model.url}") String mlModelUrl) {
        return builder
                .baseUrl(mlModelUrl)
                .build();
    }
}
