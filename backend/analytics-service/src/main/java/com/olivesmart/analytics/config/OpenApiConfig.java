package com.olivesmart.analytics.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration OpenAPI / Swagger UI pour l'API REST de demonstration.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI analyticsOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("OliveSmart - Analytics Service")
                        .version("1.0.0")
                        .description("Agregations (modeles, statistiques de prediction, vue d'ensemble) "
                                + "de la plateforme OliveSmart, exposees via GraphQL (/api/graphql) et REST (/api/analytics).")
                        .contact(new Contact().name("OliveSmart")));
    }
}
