package com.olivesmart.catalog.config;

import com.olivesmart.catalog.resource.HealthResource;
import com.olivesmart.catalog.resource.ModelCatalogResource;
import com.olivesmart.catalog.resource.ZoneCatalogResource;
import org.glassfish.jersey.server.ResourceConfig;
import org.glassfish.jersey.server.ServerProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration Jersey / JAX-RS.
 *
 * <p>spring-boot-starter-jersey enregistre Jersey comme servlet : Jersey prend le
 * relais du DispatcherServlet Spring MVC. Il faut donc declarer explicitement les
 * ressources JAX-RS (au lieu de composants @RestController auto-detectes).</p>
 *
 * <p>BV_SEND_ERROR_IN_RESPONSE active le renvoi des erreurs de validation Bean
 * Validation dans la reponse HTTP.</p>
 */
@Component
public class JerseyConfig extends ResourceConfig {

    public JerseyConfig() {
        register(ModelCatalogResource.class);
        register(HealthResource.class);
        register(ZoneCatalogResource.class);
        property(ServerProperties.BV_SEND_ERROR_IN_RESPONSE, true);
    }
}
