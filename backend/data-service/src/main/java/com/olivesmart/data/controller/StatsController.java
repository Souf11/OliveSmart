package com.olivesmart.data.controller;

import com.olivesmart.data.dto.StatsDto;
import com.olivesmart.data.service.ModelService;
import com.olivesmart.data.service.PredictionService;
import com.olivesmart.data.service.WeatherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/data")
@Tag(name = "Stats", description = "Statistiques agregees de la base OliveSmart")
public class StatsController {

    private final WeatherService weatherService;
    private final PredictionService predictionService;
    private final ModelService modelService;

    public StatsController(WeatherService weatherService,
                           PredictionService predictionService,
                           ModelService modelService) {
        this.weatherService = weatherService;
        this.predictionService = predictionService;
        this.modelService = modelService;
    }

    @GetMapping("/stats")
    @Operation(summary = "Compteurs et bornes de dates des donnees persistees")
    public StatsDto getStats() {
        return new StatsDto(
                weatherService.count(),
                predictionService.count(),
                modelService.count(),
                weatherService.minDate(),
                weatherService.maxDate());
    }
}
