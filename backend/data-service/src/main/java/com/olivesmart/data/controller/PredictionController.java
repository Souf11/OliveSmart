package com.olivesmart.data.controller;

import com.olivesmart.data.dto.PredictionRecordDto;
import com.olivesmart.data.entity.PredictionRecord;
import com.olivesmart.data.service.PredictionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/data/predictions")
@Tag(name = "Predictions", description = "Historique des predictions d'irrigation nette")
public class PredictionController {

    private final PredictionService predictionService;

    public PredictionController(PredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @GetMapping
    @Operation(summary = "Dernieres predictions (filtrables par farmerId ou parcelleId)")
    public List<PredictionRecord> getLatest(
            @RequestParam(defaultValue = "50") int limit,
            @RequestParam(required = false) Long farmerId,
            @RequestParam(required = false) Long parcelleId) {
        return predictionService.getLatest(limit, farmerId, parcelleId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Enregistrer une prediction (appele par prediction-service via Feign)")
    public PredictionRecord create(@Valid @RequestBody PredictionRecordDto dto) {
        return predictionService.save(dto);
    }
}
