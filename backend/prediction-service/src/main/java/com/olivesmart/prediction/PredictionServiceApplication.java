package com.olivesmart.prediction;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * Point d'entrée du microservice de prédiction OliveSmart.
 *
 * <p>Orchestre la prédiction du besoin net d'irrigation (mm/j) :
 * récupération de l'historique météo via data-service (Feign/Eureka),
 * sélection dynamique d'une stratégie par réflexion, puis inférence
 * déléguée au service Python ml-model-service (WebClient).</p>
 */
@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
public class PredictionServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(PredictionServiceApplication.class, args);
    }
}
