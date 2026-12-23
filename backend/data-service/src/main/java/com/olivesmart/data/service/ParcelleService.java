package com.olivesmart.data.service;

import com.olivesmart.data.config.ResourceNotFoundException;
import com.olivesmart.data.dto.ParcelleDto;
import com.olivesmart.data.dto.ZoneValidationDto;
import com.olivesmart.data.entity.Parcelle;
import com.olivesmart.data.repository.ParcelleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ParcelleService {

    private final ParcelleRepository repository;
    private final ZoneValidationService zoneValidationService;

    public ParcelleService(ParcelleRepository repository, ZoneValidationService zoneValidationService) {
        this.repository = repository;
        this.zoneValidationService = zoneValidationService;
    }

    public List<ParcelleDto> list(Long farmerId) {
        List<Parcelle> items = farmerId != null
                ? repository.findByFarmerIdOrderByCreatedAtDesc(farmerId)
                : repository.findAllByOrderByCreatedAtDesc();
        return items.stream().map(this::toDto).toList();
    }

    public ParcelleDto getById(Long id) {
        Parcelle p = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exploitation introuvable : " + id));
        return toDto(p);
    }

    public ParcelleDto create(Long farmerId, ParcelleDto dto) {
        ZoneValidationDto validation = zoneValidationService.validate(dto.latitude(), dto.longitude());
        if (!validation.inStudiedZone()) {
            throw new IllegalArgumentException(
                    validation.message() + " " + validation.generalizationWarning());
        }
        Parcelle entity = new Parcelle();
        entity.setFarmerId(farmerId);
        applyFields(entity, dto, validation);
        entity.setCreatedAt(LocalDateTime.now());
        return toDto(repository.save(entity));
    }

    public ParcelleDto update(Long id, Long farmerId, ParcelleDto dto) {
        Parcelle entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exploitation introuvable : " + id));
        if (farmerId != null && !farmerId.equals(entity.getFarmerId())) {
            throw new IllegalArgumentException("Vous n'êtes pas autorisé à modifier cette exploitation.");
        }
        ZoneValidationDto validation = zoneValidationService.validate(dto.latitude(), dto.longitude());
        if (!validation.inStudiedZone()) {
            throw new IllegalArgumentException(
                    validation.message() + " " + validation.generalizationWarning());
        }
        applyFields(entity, dto, validation);
        return toDto(repository.save(entity));
    }

    public void delete(Long id, Long farmerId) {
        Parcelle entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exploitation introuvable : " + id));
        if (farmerId != null && !farmerId.equals(entity.getFarmerId())) {
            throw new IllegalArgumentException("Vous n'êtes pas autorisé à supprimer cette exploitation.");
        }
        repository.delete(entity);
    }

    private void applyFields(Parcelle entity, ParcelleDto dto, ZoneValidationDto validation) {
        entity.setName(dto.name().trim());
        entity.setLocationName(dto.locationName() != null && !dto.locationName().isBlank()
                ? dto.locationName().trim() : "Marrakech");
        entity.setLatitude(dto.latitude());
        entity.setLongitude(dto.longitude());
        entity.setAreaHectares(dto.areaHectares());
        entity.setOliveVariety(dto.oliveVariety() != null && !dto.oliveVariety().isBlank()
                ? dto.oliveVariety() : "Picholine Marocaine");
        entity.setTreeCount(dto.treeCount() != null ? dto.treeCount() : (int) Math.round(dto.areaHectares() * 200));
        entity.setIrrigationSystem(dto.irrigationSystem() != null && !dto.irrigationSystem().isBlank()
                ? dto.irrigationSystem() : "Goutte-à-goutte");
        entity.setOrchardKc(dto.orchardKc() != null ? dto.orchardKc() : 0.70);
        entity.setInStudiedZone(validation.inStudiedZone());
        entity.setDistanceFromCenterKm(validation.distanceKm());
    }

    private ParcelleDto toDto(Parcelle p) {
        return new ParcelleDto(
                p.getId(),
                p.getFarmerId(),
                p.getName(),
                p.getLocationName(),
                p.getLatitude(),
                p.getLongitude(),
                p.getAreaHectares(),
                p.getOliveVariety(),
                p.getTreeCount(),
                p.getIrrigationSystem(),
                p.getOrchardKc(),
                p.isInStudiedZone(),
                p.getDistanceFromCenterKm()
        );
    }
}
