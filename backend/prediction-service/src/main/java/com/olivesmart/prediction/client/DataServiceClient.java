package com.olivesmart.prediction.client;

import com.olivesmart.prediction.dto.ModelDto;
import com.olivesmart.prediction.dto.ParcelleDto;
import com.olivesmart.prediction.dto.PredictionRecordDto;
import com.olivesmart.prediction.dto.WeatherRecordDto;
import com.olivesmart.prediction.dto.ZoneValidationDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

/**
 * Client OpenFeign vers le microservice data-service.
 */
@FeignClient(name = "data-service")
public interface DataServiceClient {

    @GetMapping("/api/data/weather/latest")
    List<WeatherRecordDto> getWeatherHistory(@RequestParam("days") int days);

    @PostMapping("/api/data/predictions")
    PredictionRecordDto savePrediction(@RequestBody PredictionRecordDto prediction);

    @GetMapping("/api/data/models")
    List<ModelDto> availableModels();

    @GetMapping("/api/parcelles/{id}")
    ParcelleDto getParcelle(@PathVariable("id") Long id);

    @GetMapping("/api/parcelles/validate-location")
    ZoneValidationDto validateLocation(@RequestParam("lat") double lat, @RequestParam("lon") double lon);
}
