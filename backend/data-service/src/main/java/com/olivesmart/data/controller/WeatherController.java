package com.olivesmart.data.controller;

import com.olivesmart.data.entity.WeatherRecord;
import com.olivesmart.data.service.WeatherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/data/weather")
@Tag(name = "Meteo", description = "Donnees meteo journalieres NASA POWER")
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping
    @Operation(summary = "Liste des enregistrements meteo (filtres de dates optionnels)")
    public List<WeatherRecord> getWeather(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Integer limit) {
        return weatherService.getWeather(from, to, limit);
    }

    @GetMapping("/latest")
    @Operation(summary = "Derniers enregistrements (days) ou le dernier enregistrement si days est absent")
    public Object getLatest(@RequestParam(required = false) Integer days) {
        if (days == null) {
            return weatherService.getLatestOne();
        }
        return weatherService.getLatest(days);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Creer un enregistrement meteo")
    public WeatherRecord create(@RequestBody WeatherRecord record) {
        return weatherService.create(record);
    }

    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Creer une liste d'enregistrements meteo")
    public List<WeatherRecord> createBulk(@RequestBody List<WeatherRecord> records) {
        return weatherService.createBulk(records);
    }
}
