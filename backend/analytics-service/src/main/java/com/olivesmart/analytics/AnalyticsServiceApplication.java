package com.olivesmart.analytics;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * Point d'entree du microservice "analytics-service" (port 8083).
 *
 * <p>Ce service agrege les donnees de la plateforme OliveSmart et les expose :
 * <ul>
 *     <li>via GraphQL (schema {@code graphql/schema.graphqls}) sur le chemin
 *         {@code /api/graphql} afin de passer par la gateway ;</li>
 *     <li>via une API REST de demonstration ({@code /api/analytics/**}).</li>
 * </ul>
 * Il s'appuie sur le data-service (via Feign / Eureka) pour les modeles, les
 * predictions et les statistiques, et sur le ml-model-service (Python, via
 * WebClient) pour le contenu de run.json ({@code /metrics}).</p>
 */
@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
public class AnalyticsServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AnalyticsServiceApplication.class, args);
    }
}
