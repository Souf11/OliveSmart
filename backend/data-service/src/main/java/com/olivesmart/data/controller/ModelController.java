package com.olivesmart.data.controller;

import com.olivesmart.data.entity.ModelInfo;
import com.olivesmart.data.service.ModelService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/data/models")
@Tag(name = "Modeles", description = "Metriques de validation des modeles OliveSmart")
public class ModelController {

    private final ModelService modelService;

    public ModelController(ModelService modelService) {
        this.modelService = modelService;
    }

    @GetMapping
    @Operation(summary = "Liste des modeles")
    public List<ModelInfo> getAll() {
        return modelService.getAll();
    }

    @GetMapping("/{name}")
    @Operation(summary = "Recuperer un modele par son nom")
    public ModelInfo getByName(@PathVariable String name) {
        return modelService.getByName(name);
    }

    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Creer une liste de modeles")
    public List<ModelInfo> createBulk(@RequestBody List<ModelInfo> models) {
        return modelService.createBulk(models);
    }
}
