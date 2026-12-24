package com.olivesmart.data.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.olivesmart.data.entity.Farmer;
import com.olivesmart.data.entity.ModelInfo;
import com.olivesmart.data.entity.Parcelle;
import com.olivesmart.data.entity.PredictionRecord;
import com.olivesmart.data.entity.WeatherRecord;
import com.olivesmart.data.repository.FarmerRepository;
import com.olivesmart.data.repository.ModelInfoRepository;
import com.olivesmart.data.repository.ParcelleRepository;
import com.olivesmart.data.repository.PredictionRecordRepository;
import com.olivesmart.data.repository.WeatherRecordRepository;
import com.olivesmart.data.service.AuthService;
import com.olivesmart.data.service.ZoneValidationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Alimente la base au demarrage :
 *  - meteo : charge le CSV OLIVESMART_DATA_CSV si weather_record est vide (repli sur la ressource embarquee) ;
 *  - modeles : charge seed/models.json si model_info est vide.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final WeatherRecordRepository weatherRepository;
    private final ModelInfoRepository modelRepository;
    private final FarmerRepository farmerRepository;
    private final ParcelleRepository parcelleRepository;
    private final PredictionRecordRepository predictionRepository;
    private final AuthService authService;
    private final ZoneValidationService zoneValidationService;
    private final ObjectMapper objectMapper;
    private final String csvPath;

    public DataSeeder(WeatherRecordRepository weatherRepository,
                      ModelInfoRepository modelRepository,
                      FarmerRepository farmerRepository,
                      ParcelleRepository parcelleRepository,
                      PredictionRecordRepository predictionRepository,
                      AuthService authService,
                      ZoneValidationService zoneValidationService,
                      ObjectMapper objectMapper,
                      @Value("${olivesmart.data.csv:}") String csvPath) {
        this.weatherRepository = weatherRepository;
        this.modelRepository = modelRepository;
        this.farmerRepository = farmerRepository;
        this.parcelleRepository = parcelleRepository;
        this.predictionRepository = predictionRepository;
        this.authService = authService;
        this.zoneValidationService = zoneValidationService;
        this.objectMapper = objectMapper;
        this.csvPath = csvPath;
    }

    @Override
    public void run(String... args) {
        seedWeather();
        seedModels();
        seedFarmersAndParcelles();
        seedAdmin();
    }

    private void seedWeather() {
        if (weatherRepository.count() > 0) {
            log.info("Seeding meteo ignore : {} enregistrements deja presents.", weatherRepository.count());
            return;
        }

        Path external = (csvPath == null || csvPath.isBlank()) ? null : Paths.get(csvPath);
        if (external != null && Files.exists(external)) {
            try (BufferedReader reader = Files.newBufferedReader(external, StandardCharsets.UTF_8)) {
                List<WeatherRecord> records = parseWeather(reader);
                weatherRepository.saveAll(records);
                log.info("Seeding meteo : {} enregistrements charges depuis {}", records.size(), external);
            } catch (IOException e) {
                log.warn("Echec de lecture du CSV meteo {} : {}", external, e.getMessage());
            }
            return;
        }

        log.warn("Fichier CSV meteo externe introuvable ({}). Utilisation de la ressource de secours.",
                external == null ? "non configure" : external.toString());
        ClassPathResource resource = new ClassPathResource("seed/weather_sample.csv");
        if (!resource.exists()) {
            log.warn("Ressource de secours seed/weather_sample.csv absente : aucun seeding meteo effectue.");
            return;
        }
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
            List<WeatherRecord> records = parseWeather(reader);
            weatherRepository.saveAll(records);
            log.info("Seeding meteo : {} enregistrements charges depuis la ressource de secours.", records.size());
        } catch (IOException e) {
            log.warn("Echec de lecture de la ressource de secours : {}", e.getMessage());
        }
    }

    private List<WeatherRecord> parseWeather(BufferedReader reader) throws IOException {
        List<WeatherRecord> records = new ArrayList<>();
        String header = reader.readLine();
        if (header == null) {
            return records;
        }
        String[] columns = header.split(",");
        Map<String, Integer> index = new HashMap<>();
        for (int i = 0; i < columns.length; i++) {
            index.put(columns[i].trim().toLowerCase(), i);
        }

        String line;
        while ((line = reader.readLine()) != null) {
            if (line.isBlank()) {
                continue;
            }
            String[] values = line.split(",");
            try {
                WeatherRecord record = new WeatherRecord();
                record.setDate(LocalDate.parse(value(values, index, "date")));
                record.setTmin(parseDouble(value(values, index, "tmin")));
                record.setTmax(parseDouble(value(values, index, "tmax")));
                record.setDew(parseDouble(value(values, index, "dew")));
                record.setWind(parseDouble(value(values, index, "wind")));
                record.setSolar(parseDouble(value(values, index, "solar")));
                record.setRain(parseDouble(value(values, index, "rain")));
                record.setPressure(parseDouble(value(values, index, "pressure")));
                records.add(record);
            } catch (Exception e) {
                log.warn("Ligne meteo ignoree ({}) : {}", line, e.getMessage());
            }
        }
        return records;
    }

    private String value(String[] values, Map<String, Integer> index, String column) {
        Integer i = index.get(column);
        if (i == null || i >= values.length) {
            return null;
        }
        return values[i].trim();
    }

    private Double parseDouble(String raw) {
        if (raw == null || raw.isEmpty()) {
            return null;
        }
        return Double.valueOf(raw);
    }

    private void seedModels() {
        if (modelRepository.count() > 0) {
            log.info("Seeding modeles ignore : {} modeles deja presents.", modelRepository.count());
            return;
        }
        ClassPathResource resource = new ClassPathResource("seed/models.json");
        if (!resource.exists()) {
            log.warn("Ressource seed/models.json absente : aucun seeding modeles effectue.");
            return;
        }
        try (InputStream is = resource.getInputStream()) {
            List<ModelInfo> models = objectMapper.readValue(is, new TypeReference<List<ModelInfo>>() {});
            modelRepository.saveAll(models);
            log.info("Seeding modeles : {} modeles charges.", models.size());
        } catch (IOException e) {
            log.warn("Echec de lecture de seed/models.json : {}", e.getMessage());
        }
    }

    private void seedFarmersAndParcelles() {
        if (farmerRepository.count() > 0) {
            return;
        }
        Farmer demo = new Farmer();
        demo.setFullName("Ahmed El Mansouri");
        demo.setEmail("ahmed@olivesmart.ma");
        demo.setPasswordHash(authService.hashPassword("olive123"));
        demo.setPhone("+212 6 61 23 45 67");
        demo.setRegion("Marrakech-Safi");
        demo.setRole("USER");
        demo.setCreatedAt(LocalDateTime.now());
        demo = farmerRepository.save(demo);

        Parcelle p1 = createSeedParcelle(demo.getId(), "Verger Menara", "Marrakech - Route de l'Ourika",
                31.5912, -7.9895, 4.5, "Picholine Marocaine", 900, "Goutte-à-goutte", 0.70);
        Parcelle p2 = createSeedParcelle(demo.getId(), "Domaine Tensift", "Marrakech - Palmeraie Nord",
                31.6820, -7.9510, 8.0, "Haouzia", 1600, "Goutte-à-goutte", 0.72);
        Parcelle p3 = createSeedParcelle(demo.getId(), "Oliveraie Loudaya", "Marrakech - Route d'Agadir",
                31.5760, -8.1450, 3.2, "Menara", 640, "Gravitaire", 0.68);
        p1 = parcelleRepository.save(p1);
        p2 = parcelleRepository.save(p2);
        p3 = parcelleRepository.save(p3);

        if (predictionRepository.count() == 0) {
            seedPrediction(demo.getId(), p1, 3.42, 3.48, LocalDateTime.now().minusDays(4));
            seedPrediction(demo.getId(), p1, 3.65, 3.70, LocalDateTime.now().minusDays(2));
            seedPrediction(demo.getId(), p2, 3.88, 3.91, LocalDateTime.now().minusDays(1));
            seedPrediction(demo.getId(), p3, 3.15, 3.20, LocalDateTime.now().minusHours(6));
        }
        log.info("Seeding demo : agriculteur ahmed@olivesmart.ma + 3 parcelles à Marrakech.");
    }

    private void seedAdmin() {
        if (farmerRepository.existsByEmailIgnoreCase("admin@olivesmart.ma")) {
            return;
        }
        Farmer admin = new Farmer();
        admin.setFullName("Administrateur OliveSmart");
        admin.setEmail("admin@olivesmart.ma");
        admin.setPasswordHash(authService.hashPassword("admin123"));
        admin.setPhone("+212 5 24 00 00 00");
        admin.setRegion("Marrakech-Safi");
        admin.setRole("ADMIN");
        admin.setCreatedAt(LocalDateTime.now());
        farmerRepository.save(admin);
        log.info("Seeding admin : compte admin@olivesmart.ma cree.");
    }

    private Parcelle createSeedParcelle(Long farmerId, String name, String location,
                                        double lat, double lon, double areaHa,
                                        String variety, int trees, String system, double kc) {
        var val = zoneValidationService.validate(lat, lon);
        Parcelle p = new Parcelle();
        p.setFarmerId(farmerId);
        p.setName(name);
        p.setLocationName(location);
        p.setLatitude(lat);
        p.setLongitude(lon);
        p.setAreaHectares(areaHa);
        p.setOliveVariety(variety);
        p.setTreeCount(trees);
        p.setIrrigationSystem(system);
        p.setOrchardKc(kc);
        p.setInStudiedZone(val.inStudiedZone());
        p.setDistanceFromCenterKm(val.distanceKm());
        p.setCreatedAt(LocalDateTime.now());
        return p;
    }

    private void seedPrediction(Long farmerId, Parcelle p, double mmNet, double fao56, LocalDateTime when) {
        PredictionRecord r = new PredictionRecord();
        r.setCreatedAt(when);
        r.setModel("hybrid_xgboost");
        r.setMmPerDayNet(mmNet);
        r.setFao56MmPerDayNet(fao56);
        r.setOrchardKc(p.getOrchardKc());
        r.setDepletionStart(0.0);
        r.setIntervalLow(Math.round((mmNet - 0.15) * 100.0) / 100.0);
        r.setIntervalHigh(Math.round((mmNet + 0.15) * 100.0) / 100.0);
        r.setInTrainingDomain(true);
        r.setRequestedBy("seed");
        r.setFarmerId(farmerId);
        r.setParcelleId(p.getId());
        r.setParcelleName(p.getName());
        r.setLatitude(p.getLatitude());
        r.setLongitude(p.getLongitude());
        r.setAreaHectares(p.getAreaHectares());
        r.setWaterVolumeM3PerDay(Math.round(mmNet * p.getAreaHectares() * 10.0 * 100.0) / 100.0);
        r.setLitersPerTreePerDay(p.getTreeCount() != null && p.getTreeCount() > 0
                ? Math.round((mmNet * p.getAreaHectares() * 10000.0 / p.getTreeCount()) * 100.0) / 100.0
                : null);
        r.setDistanceFromCenterKm(p.getDistanceFromCenterKm());
        predictionRepository.save(r);
    }
}
