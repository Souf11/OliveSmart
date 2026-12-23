package com.olivesmart.analytics.graphql;

import com.fasterxml.jackson.databind.JsonNode;
import com.olivesmart.analytics.client.DataServiceClient;
import com.olivesmart.analytics.client.MlModelClient;
import com.olivesmart.analytics.dto.IrrigationStats;
import com.olivesmart.analytics.dto.Model;
import com.olivesmart.analytics.dto.Overview;
import com.olivesmart.analytics.dto.ParcelleStatsDto;
import com.olivesmart.analytics.dto.PredictionStats;
import com.olivesmart.analytics.dto.RemoteModel;
import com.olivesmart.analytics.dto.RemoteStats;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Resolveurs GraphQL pour le type {@code Query}.
 *
 * <p>Les donnees proviennent :
 * <ul>
 *     <li>du data-service (Feign / Eureka) pour les modeles, predictions et stats ;</li>
 *     <li>du ml-model-service (WebClient) pour le contenu de run.json (modele selectionne,
 *         metriques de validation).</li>
 * </ul>
 * Chaque appel distant est tolerant : en cas d'indisponibilite, des listes/valeurs
 * vides (ou {@code null}) sont renvoyees plutot que de faire echouer la requete.</p>
 */
@Controller
public class AnalyticsQueryResolver {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsQueryResolver.class);
    private static final Duration REMOTE_TIMEOUT = Duration.ofSeconds(3);

    private final DataServiceClient dataServiceClient;
    private final MlModelClient mlModelClient;

    public AnalyticsQueryResolver(DataServiceClient dataServiceClient, MlModelClient mlModelClient) {
        this.dataServiceClient = dataServiceClient;
        this.mlModelClient = mlModelClient;
    }

    /** Catalogue des modeles (enrichi si possible des metriques de validation). */
    @QueryMapping
    public List<Model> models() {
        Map<String, Model> metricsModels = modelsFromMetrics(safeMetrics());
        Map<String, Model> merged = new LinkedHashMap<>();

        for (Model model : fetchRemoteModels()) {
            if (model.getName() == null) {
                continue;
            }
            Model metricsModel = metricsModels.get(model.getName());
            merged.put(model.getName(), enrich(model, metricsModel));
        }
        // Ajoute les modeles presents uniquement dans run.json (si data-service indisponible).
        metricsModels.forEach(merged::putIfAbsent);

        return new ArrayList<>(merged.values());
    }

    /** Modele selectionne par la phase d'entrainement. */
    @QueryMapping
    public Model selectedModel() {
        List<Model> models = models();
        String selectedName = selectedModelName(safeMetrics(), models);
        if (selectedName == null) {
            return null;
        }
        return models.stream()
                .filter(m -> selectedName.equals(m.getName()))
                .findFirst()
                .orElse(null);
    }

    /** Comparaison des modeles a partir des metriques de validation de run.json. */
    @QueryMapping
    public List<Model> modelComparison() {
        return new ArrayList<>(modelsFromMetrics(safeMetrics()).values());
    }

    /** Statistiques agregees des predictions (mm/jour). */
    @QueryMapping
    public PredictionStats predictionStats() {
        return toPredictionStats(fetchRemoteStats());
    }

    /** Statistiques d'irrigation par exploitation et globales. */
    @QueryMapping
    public IrrigationStats irrigationStats(@Argument Integer farmerId) {
        return computeIrrigationStats(farmerId != null ? farmerId.longValue() : null);
    }

    public IrrigationStats computeIrrigationStats(Long farmerId) {
        IrrigationStats stats = new IrrigationStats();
        List<Map<String, Object>> parcelles = safeParcelles(farmerId);
        List<Map<String, Object>> preds = safePredictions(farmerId);

        stats.setTotalParcelles(parcelles.size());
        double totalArea = 0.0;
        Map<Long, Map<String, Object>> parcelleById = new LinkedHashMap<>();
        for (Map<String, Object> p : parcelles) {
            totalArea += num(p.get("areaHectares"));
            Long id = longOrNull(p.get("id"));
            if (id != null) {
                parcelleById.put(id, p);
            }
        }
        stats.setTotalAreaHectares(roundFloat(totalArea));
        stats.setTotalPredictions(preds.size());

        double sumMm = 0.0;
        double minMm = Double.MAX_VALUE;
        double maxMm = 0.0;
        int mmCount = 0;
        double sumM3 = 0.0;
        int m3Count = 0;

        Map<Long, List<Map<String, Object>>> predsByParcelle = new LinkedHashMap<>();
        for (Map<String, Object> pr : preds) {
            double mm = num(pr.get("mmPerDayNet"));
            if (mm > 0) {
                sumMm += mm;
                minMm = Math.min(minMm, mm);
                maxMm = Math.max(maxMm, mm);
                mmCount++;
            }
            double m3 = num(pr.get("waterVolumeM3PerDay"));
            if (m3 > 0) {
                sumM3 += m3;
                m3Count++;
            }
            Long pid = longOrNull(pr.get("parcelleId"));
            if (pid != null) {
                predsByParcelle.computeIfAbsent(pid, k -> new ArrayList<>()).add(pr);
            }
        }

        stats.setAvgMmPerDayNet(mmCount > 0 ? roundFloat(sumMm / mmCount) : 0f);
        stats.setMinMmPerDayNet(mmCount > 0 ? roundFloat(minMm) : 0f);
        stats.setMaxMmPerDayNet(mmCount > 0 ? roundFloat(maxMm) : 0f);
        stats.setAvgDailyWaterM3(m3Count > 0 ? roundFloat(sumM3 / m3Count) : 0f);

        List<ParcelleStatsDto> byParcelle = new ArrayList<>();
        double totalLatestDailyM3 = 0.0;
        for (Map.Entry<Long, Map<String, Object>> entry : parcelleById.entrySet()) {
            Long pid = entry.getKey();
            Map<String, Object> p = entry.getValue();
            List<Map<String, Object>> list = predsByParcelle.getOrDefault(pid, List.of());

            ParcelleStatsDto dto = new ParcelleStatsDto();
            dto.setParcelleId(pid);
            dto.setParcelleName(String.valueOf(p.getOrDefault("name", "Parcelle #" + pid)));
            dto.setAreaHectares(roundFloat(num(p.get("areaHectares"))));
            dto.setPredictionCount(list.size());

            if (!list.isEmpty()) {
                double pSumMm = list.stream().mapToDouble(x -> num(x.get("mmPerDayNet"))).sum();
                double pSumM3 = list.stream().mapToDouble(x -> num(x.get("waterVolumeM3PerDay"))).sum();
                dto.setAvgMmPerDayNet(roundFloat(pSumMm / list.size()));
                dto.setAvgWaterVolumeM3PerDay(roundFloat(pSumM3 / list.size()));
                double latestMm = num(list.get(0).get("mmPerDayNet"));
                double latestM3 = num(list.get(0).get("waterVolumeM3PerDay"));
                dto.setLatestMmPerDayNet(roundFloat(latestMm));
                dto.setLatestWaterVolumeM3PerDay(roundFloat(latestM3));
                totalLatestDailyM3 += latestM3;
            } else {
                dto.setAvgMmPerDayNet(0f);
                dto.setAvgWaterVolumeM3PerDay(0f);
                dto.setLatestMmPerDayNet(0f);
                dto.setLatestWaterVolumeM3PerDay(0f);
            }
            byParcelle.add(dto);
        }
        stats.setTotalDailyWaterM3(roundFloat(totalLatestDailyM3));
        stats.setByParcelle(byParcelle);
        return stats;
    }

    private List<Map<String, Object>> safeParcelles(Long farmerId) {
        try {
            List<Map<String, Object>> res = dataServiceClient.getParcelles(farmerId);
            return res != null ? res : List.of();
        } catch (Exception e) {
            log.warn("data-service indisponible pour /api/parcelles : {}", e.getMessage());
            return List.of();
        }
    }

    private List<Map<String, Object>> safePredictions(Long farmerId) {
        try {
            List<Map<String, Object>> res = dataServiceClient.getPredictionsByFarmer(200, farmerId);
            return res != null ? res : List.of();
        } catch (Exception e) {
            log.warn("data-service indisponible pour /api/data/predictions : {}", e.getMessage());
            return List.of();
        }
    }

    private static double num(Object o) {
        return o instanceof Number n ? n.doubleValue() : 0.0;
    }

    private static Long longOrNull(Object o) {
        return o instanceof Number n ? n.longValue() : null;
    }

    private static float roundFloat(double v) {
        return (float) (Math.round(v * 100.0) / 100.0);
    }

    /** Vue d'ensemble combinant statistiques, modeles et modele selectionne. */
    @QueryMapping
    public Overview overview() {
        List<Model> models = models();
        JsonNode metrics = safeMetrics();
        RemoteStats stats = fetchRemoteStats();

        Overview overview = new Overview();
        overview.setSelectedModel(selectedModelName(metrics, models));
        overview.setModels(models);
        overview.setWeatherRecords(stats != null ? stats.getWeatherRecords() : null);

        PredictionStats predictionStats = toPredictionStats(stats);
        overview.setPredictions(predictionStats.getCount());
        return overview;
    }

    // ------------------------------------------------------------------
    // Appels distants tolerants
    // ------------------------------------------------------------------

    private List<Model> fetchRemoteModels() {
        try {
            List<RemoteModel> remote = dataServiceClient.getModels();
            if (remote == null) {
                return new ArrayList<>();
            }
            List<Model> result = new ArrayList<>(remote.size());
            for (RemoteModel r : remote) {
                result.add(toModel(r));
            }
            return result;
        } catch (Exception e) {
            log.warn("data-service indisponible pour /api/data/models : {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private RemoteStats fetchRemoteStats() {
        try {
            return dataServiceClient.getStats();
        } catch (Exception e) {
            log.warn("data-service indisponible pour /api/data/stats : {}", e.getMessage());
            return null;
        }
    }

    private Integer fetchPredictionCount() {
        try {
            List<Map<String, Object>> predictions = dataServiceClient.getPredictions(100);
            return predictions == null ? null : predictions.size();
        } catch (Exception e) {
            log.warn("data-service indisponible pour /api/data/predictions : {}", e.getMessage());
            return null;
        }
    }

    private JsonNode safeMetrics() {
        try {
            return mlModelClient.metricsJson().block(REMOTE_TIMEOUT);
        } catch (Exception e) {
            log.warn("ml-model-service indisponible pour /metrics : {}", e.getMessage());
            return null;
        }
    }

    // ------------------------------------------------------------------
    // Mappings / helpers
    // ------------------------------------------------------------------

    private Model toModel(RemoteModel remote) {
        Model model = new Model();
        model.setName(remote.getName());
        model.setFamily(remote.getFamily() != null ? remote.getFamily() : familyOf(remote.getName()));
        model.setSelected(remote.getSelected());
        model.setMae(remote.getMae());
        model.setRmse(remote.getRmse());
        model.setR2(remote.getR2());
        model.setWape(remote.getWape());
        model.setBias(remote.getBias());
        return model;
    }

    /** Complete les metriques manquantes d'un modele a partir de run.json. */
    private Model enrich(Model model, Model metricsModel) {
        if (metricsModel == null) {
            return model;
        }
        if (model.getMae() == null) {
            model.setMae(metricsModel.getMae());
        }
        if (model.getRmse() == null) {
            model.setRmse(metricsModel.getRmse());
        }
        if (model.getR2() == null) {
            model.setR2(metricsModel.getR2());
        }
        if (model.getWape() == null) {
            model.setWape(metricsModel.getWape());
        }
        if (model.getBias() == null) {
            model.setBias(metricsModel.getBias());
        }
        if (model.getFamily() == null) {
            model.setFamily(metricsModel.getFamily());
        }
        return model;
    }

    private Map<String, Model> modelsFromMetrics(JsonNode metrics) {
        Map<String, Model> result = new LinkedHashMap<>();
        if (metrics == null) {
            return result;
        }
        JsonNode validation = metrics.path("validation");
        if (!validation.isArray()) {
            return result;
        }
        for (JsonNode node : validation) {
            String name = text(node, "model");
            if (name == null || name.isBlank()) {
                continue;
            }
            Model model = new Model();
            model.setName(name);
            model.setFamily(familyOf(name));
            model.setMae(floatOrNull(node, "MAE"));
            model.setRmse(floatOrNull(node, "RMSE"));
            model.setR2(floatOrNull(node, "R2"));
            model.setWape(floatOrNull(node, "WAPE"));
            model.setBias(floatOrNull(node, "bias"));
            result.put(name, model);
        }
        return result;
    }

    private PredictionStats toPredictionStats(RemoteStats stats) {
        PredictionStats predictionStats = new PredictionStats();
        if (stats != null) {
            Integer count = stats.getCount() != null ? stats.getCount() : stats.getPredictions();
            predictionStats.setCount(count);
            predictionStats.setAvgMmPerDayNet(stats.getAvgMmPerDayNet());
            predictionStats.setMaxMmPerDayNet(stats.getMaxMmPerDayNet());
            predictionStats.setMinMmPerDayNet(stats.getMinMmPerDayNet());
        }
        if (predictionStats.getCount() == null) {
            predictionStats.setCount(fetchPredictionCount());
        }
        return predictionStats;
    }

    private String selectedModelName(JsonNode metrics, List<Model> models) {
        if (metrics != null) {
            JsonNode selected = metrics.get("selected");
            if (selected != null && selected.isTextual() && !selected.asText().isBlank()) {
                return selected.asText();
            }
        }
        return models.stream()
                .filter(m -> Boolean.TRUE.equals(m.getSelected()))
                .map(Model::getName)
                .findFirst()
                .orElse(null);
    }

    private static String familyOf(String name) {
        if (name == null) {
            return null;
        }
        return name.startsWith("hybrid") ? "hybrid" : name;
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value != null && value.isTextual() ? value.asText() : null;
    }

    private static Float floatOrNull(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value != null && value.isNumber() ? (float) value.asDouble() : null;
    }
}
