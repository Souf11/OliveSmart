package com.olivesmart.prediction.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.olivesmart.prediction.client.DataServiceClient;
import com.olivesmart.prediction.client.MlModelClient;
import com.olivesmart.prediction.dto.ModelDto;
import com.olivesmart.prediction.dto.ParcelleDto;
import com.olivesmart.prediction.dto.PredictionRecordDto;
import com.olivesmart.prediction.dto.PredictionRequest;
import com.olivesmart.prediction.dto.PredictionResponse;
import com.olivesmart.prediction.dto.StrategyInfo;
import com.olivesmart.prediction.dto.ZoneValidationDto;
import com.olivesmart.prediction.strategy.PredictionStrategy;
import com.olivesmart.prediction.strategy.StrategyResolver;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * API REST du service de prédiction OliveSmart.
 *
 * <p>Flux adapté à la zone étudiée (Marrakech) :</p>
 * <ol>
 *   <li>Résolution de la parcelle (si parcelleId fourni) et validation géographique
 *       de la zone étudiée auprès de data-service (OpenFeign) ;</li>
 *   <li>Blocage explicite si la localisation est hors zone étudiée (pas d'utilisation
 *       du modèle sans validation préalable de généralisation) ;</li>
 *   <li>Sélection dynamique de la stratégie par réflexion et appel à ml-model-service ;</li>
 *   <li>Calcul des volumes d'eau (m³/j et L/arbre/j) selon la superficie de la parcelle ;</li>
 *   <li>Persistance de la prédiction liée à l'exploitation et à l'agriculteur.</li>
 * </ol>
 */
@RestController
@RequestMapping("/api/predict")
@Tag(name = "Prédiction", description = "Prédiction du besoin net d'irrigation (mm/j et m³/j) dans la zone étudiée de Marrakech")
public class PredictionController {

    private static final Logger log = LoggerFactory.getLogger(PredictionController.class);

    private static final int DEFAULT_DAYS = 60;
    private static final double DEFAULT_MARRAKECH_LAT = 31.6295;
    private static final double DEFAULT_MARRAKECH_LON = -7.9811;

    private final StrategyResolver strategyResolver;
    private final DataServiceClient dataServiceClient;
    private final MlModelClient mlModelClient;

    public PredictionController(StrategyResolver strategyResolver,
                                DataServiceClient dataServiceClient,
                                MlModelClient mlModelClient) {
        this.strategyResolver = strategyResolver;
        this.dataServiceClient = dataServiceClient;
        this.mlModelClient = mlModelClient;
    }

    @PostMapping
    @Operation(summary = "Prédire le besoin net d'irrigation pour une parcelle ou un point de la zone étudiée (Marrakech)")
    public PredictionResponse predict(@Valid @RequestBody PredictionRequest request) {
        ParcelleDto parcelle = null;
        if (request.parcelleId() != null) {
            parcelle = dataServiceClient.getParcelle(request.parcelleId());
        }

        double lat = parcelle != null && parcelle.latitude() != null
                ? parcelle.latitude()
                : (request.latitude() != null ? request.latitude() : DEFAULT_MARRAKECH_LAT);
        double lon = parcelle != null && parcelle.longitude() != null
                ? parcelle.longitude()
                : (request.longitude() != null ? request.longitude() : DEFAULT_MARRAKECH_LON);

        ZoneValidationDto zoneCheck = dataServiceClient.validateLocation(lat, lon);
        if (!zoneCheck.inStudiedZone()) {
            throw new IllegalArgumentException(
                    zoneCheck.message() + " " + zoneCheck.generalizationWarning());
        }

        Double effectiveKc = request.kc() != null
                ? request.kc()
                : (parcelle != null && parcelle.orchardKc() != null ? parcelle.orchardKc() : 0.70);
        Double areaHa = parcelle != null && parcelle.areaHectares() != null
                ? parcelle.areaHectares()
                : (request.areaHectares() != null ? request.areaHectares() : 1.0);
        Integer treeCount = parcelle != null && parcelle.treeCount() != null
                ? parcelle.treeCount()
                : request.treeCount();
        Long farmerId = parcelle != null ? parcelle.farmerId() : request.farmerId();
        String parcelleName = parcelle != null ? parcelle.name() : "Point étudié Marrakech";

        PredictionRequest effective = new PredictionRequest(
                request.model(),
                effectiveKc,
                request.initial(),
                request.days() != null ? request.days() : DEFAULT_DAYS,
                request.parcelleId(),
                farmerId,
                lat,
                lon,
                areaHa,
                treeCount);

        PredictionStrategy strategy = strategyResolver.resolveForModel(effective.model());
        log.info("Modèle='{}' parcelle='{}' -> stratégie={}", effective.model(), parcelleName, strategy.getClass().getSimpleName());

        PredictionResponse raw = strategyResolver.invoke(strategy, effective);

        Double waterVolumeM3 = raw.mmPerDayNet() != null && areaHa != null
                ? round2(raw.mmPerDayNet() * areaHa * 10.0)
                : null;
        Double litersPerTree = raw.mmPerDayNet() != null && areaHa != null && treeCount != null && treeCount > 0
                ? round2((raw.mmPerDayNet() * areaHa * 10000.0) / treeCount)
                : null;

        PredictionResponse enriched = new PredictionResponse(
                raw.mmPerDayNet(),
                raw.fao56MmPerDayNet(),
                raw.model(),
                raw.date(),
                raw.intervalLow(),
                raw.intervalHigh(),
                raw.inTrainingDomain(),
                raw.strategyUsed(),
                raw.family(),
                effective.parcelleId(),
                parcelleName,
                areaHa,
                waterVolumeM3,
                litersPerTree,
                lat,
                lon,
                zoneCheck.distanceKm(),
                zoneCheck.zoneName());

        persist(effective, enriched);
        return enriched;
    }

    @GetMapping("/strategies")
    @Operation(summary = "Stratégies découvertes dynamiquement (démonstration réflexion / IoC)")
    public List<StrategyInfo> strategies() {
        return strategyResolver.list();
    }

    @GetMapping("/models")
    @Operation(summary = "Modèles disponibles (proxy vers ml-model-service, repli vide si indisponible)")
    public List<ModelDto> models() {
        try {
            return mlModelClient.models();
        } catch (RuntimeException ex) {
            log.warn("ml-model-service indisponible pour /models : {}", ex.getMessage());
            return List.of();
        }
    }

    @GetMapping("/health-model")
    @Operation(summary = "État du service de modèles (proxy vers /health)")
    public JsonNode healthModel() {
        return mlModelClient.health();
    }

    private void persist(PredictionRequest request, PredictionResponse response) {
        PredictionRecordDto record = new PredictionRecordDto(
                null,
                null,
                response.model(),
                response.mmPerDayNet(),
                response.fao56MmPerDayNet(),
                request.kc(),
                request.initial(),
                response.intervalLow(),
                response.intervalHigh(),
                response.inTrainingDomain(),
                "prediction-service",
                request.farmerId(),
                response.parcelleId(),
                response.parcelleName(),
                response.latitude(),
                response.longitude(),
                response.areaHectares(),
                response.waterVolumeM3PerDay(),
                response.litersPerTreePerDay(),
                response.distanceFromCenterKm());
        try {
            dataServiceClient.savePrediction(record);
        } catch (RuntimeException ex) {
            log.warn("Échec de la persistance de la prédiction via data-service : {}", ex.getMessage());
        }
    }

    private static double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
