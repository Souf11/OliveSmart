package com.olivesmart.data.controller;

import com.olivesmart.data.dto.ParcelleDto;
import com.olivesmart.data.dto.ZoneValidationDto;
import com.olivesmart.data.service.AuthService;
import com.olivesmart.data.service.ParcelleService;
import com.olivesmart.data.service.ZoneValidationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/parcelles")
@Tag(name = "Parcelles / Localisation", description = "Gestion des exploitations agricoles et validation de la zone étudiée (Marrakech)")
public class ParcelleController {

    private final ParcelleService parcelleService;
    private final ZoneValidationService zoneValidationService;
    private final AuthService authService;

    public ParcelleController(ParcelleService parcelleService,
                              ZoneValidationService zoneValidationService,
                              AuthService authService) {
        this.parcelleService = parcelleService;
        this.zoneValidationService = zoneValidationService;
        this.authService = authService;
    }

    @GetMapping("/zone-info")
    @Operation(summary = "Informations sur la zone géographique étudiée (Marrakech)")
    public ZoneValidationDto zoneInfo() {
        return zoneValidationService.zoneInfo();
    }

    @GetMapping("/validate-location")
    @Operation(summary = "Vérifie si des coordonnées (lat, lon) appartiennent à la zone étudiée de Marrakech")
    public ZoneValidationDto validateLocation(@RequestParam double lat, @RequestParam double lon) {
        return zoneValidationService.validate(lat, lon);
    }

    @GetMapping
    @Operation(summary = "Liste des exploitations de l'agriculteur (ou toutes si admin/interne)")
    public List<ParcelleDto> list(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(required = false) Long farmerId) {
        Long effectiveFarmerId = resolveFarmerId(authorization, farmerId);
        return parcelleService.list(effectiveFarmerId);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'une exploitation par ID")
    public ParcelleDto getById(@PathVariable Long id) {
        return parcelleService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Enregistrer une nouvelle exploitation dans la zone étudiée")
    public ParcelleDto create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody ParcelleDto dto) {
        Long farmerId = resolveFarmerId(authorization, dto.farmerId());
        if (farmerId == null) {
            throw new IllegalArgumentException("Identifiant agriculteur requis pour créer une exploitation.");
        }
        return parcelleService.create(farmerId, dto);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour une exploitation")
    public ParcelleDto update(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody ParcelleDto dto) {
        Long farmerId = resolveFarmerId(authorization, dto.farmerId());
        return parcelleService.update(id, farmerId, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Supprimer une exploitation")
    public void delete(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        Long farmerId = resolveFarmerId(authorization, null);
        parcelleService.delete(id, farmerId);
    }

    private Long resolveFarmerId(String authorization, Long fallbackFarmerId) {
        if (authorization != null && authorization.startsWith("Bearer ")) {
            return authService.extractFarmerId(authorization);
        }
        return fallbackFarmerId;
    }
}
