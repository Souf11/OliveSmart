package com.olivesmart.catalog.resource;

import com.olivesmart.catalog.client.MlModelClient;
import com.olivesmart.catalog.dto.CatalogEntryDto;
import com.olivesmart.catalog.dto.ModelDto;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Ressource JAX-RS du catalogue des modeles OliveSmart.
 *
 * <p>NB : Jersey prend le relais du DispatcherServlet Spring MVC (via
 * spring-boot-starter-jersey), donc cette classe est une ressource JAX-RS
 * annotees avec @Path / @GET ... et NON un @RestController Spring.</p>
 */
@Component
@Path("/api/catalog/models")
@Produces(MediaType.APPLICATION_JSON)
public class ModelCatalogResource {

    private final MlModelClient mlModelClient;

    /** Stockage en memoire (thread-safe) des annotations de catalogue. */
    private final ConcurrentHashMap<String, CatalogEntryDto> entries = new ConcurrentHashMap<>();

    @Autowired
    public ModelCatalogResource(MlModelClient mlModelClient) {
        this.mlModelClient = mlModelClient;
    }

    /** GET /api/catalog/models : liste des modeles. */
    @GET
    public List<ModelDto> listModels() {
        return mlModelClient.models();
    }

    /** GET /api/catalog/models/selected : modele selectionne. */
    @GET
    @Path("/selected")
    public ModelDto getSelectedModel() {
        List<ModelDto> models = mlModelClient.models();
        if (models == null) {
            return null;
        }
        return models.stream()
                .filter(ModelDto::isSelected)
                .findFirst()
                .orElse(null);
    }

    /** GET /api/catalog/models/metrics : metriques brutes (run.json via /metrics). */
    @GET
    @Path("/metrics")
    public Map<String, Object> getMetrics() {
        return mlModelClient.metrics();
    }

    /**
     * GET /api/catalog/models/{name} : un modele par son nom.
     * (Le chemin litteral /selected et /metrics est prioritaire sur ce template.)
     */
    @GET
    @Path("/{name}")
    public Response getModel(@PathParam("name") String name) {
        List<ModelDto> models = mlModelClient.models();
        ModelDto model = (models == null) ? null : models.stream()
                .filter(m -> name.equals(m.getName()))
                .findFirst()
                .orElse(null);

        if (model == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(Map.of("error", "NOT_FOUND",
                            "message", "Modele introuvable : " + name))
                    .build();
        }
        return Response.ok(model).build();
    }

    /** POST /api/catalog/models : enregistre une annotation/tag de catalogue. */
    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    public Response createEntry(CatalogEntryDto entry) {
        String id = UUID.randomUUID().toString();
        CatalogEntryDto created = new CatalogEntryDto(id, entry.getName(), entry.getTag());
        entries.put(id, created);
        return Response.status(Response.Status.CREATED).entity(created).build();
    }
}
