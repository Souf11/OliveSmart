package com.olivesmart.catalog;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * Point d'entree du microservice "jersey-service" (port 8084).
 *
 * <p>Ce service expose le catalogue des modeles OliveSmart via JAX-RS / Jersey.
 * Avec spring-boot-starter-jersey, Jersey est enregistre comme servlet et prend
 * le relais du DispatcherServlet de Spring MVC : les endpoints sont donc declares
 * avec les annotations JAX-RS (jakarta.ws.rs.*) et NON avec @RestController.</p>
 */
@SpringBootApplication
@EnableDiscoveryClient
public class JerseyServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(JerseyServiceApplication.class, args);
    }
}
