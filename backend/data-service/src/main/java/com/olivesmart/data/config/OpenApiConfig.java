package com.olivesmart.data.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI oliveSmartOpenAPI() {
        return new OpenAPI().info(new Info()
                .title("OliveSmart - Data Service")
                .version("1.0.0")
                .description("Microservice de persistance des donnees meteo, predictions et metriques de modeles."));
    }
}
