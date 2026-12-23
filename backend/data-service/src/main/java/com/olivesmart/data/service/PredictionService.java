package com.olivesmart.data.service;

import com.olivesmart.data.dto.PredictionRecordDto;
import com.olivesmart.data.entity.PredictionRecord;
import com.olivesmart.data.repository.PredictionRecordRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PredictionService {

    private final PredictionRecordRepository repository;

    public PredictionService(PredictionRecordRepository repository) {
        this.repository = repository;
    }

    /**
     * Dernieres predictions enregistrees, triees par createdAt DESC.
     */
    public List<PredictionRecord> getLatest(int limit, Long farmerId, Long parcelleId) {
        PageRequest page = PageRequest.of(0, limit);
        if (parcelleId != null) {
            return repository.findByParcelleIdOrderByCreatedAtDesc(parcelleId, page);
        }
        if (farmerId != null) {
            return repository.findByFarmerIdOrderByCreatedAtDesc(farmerId, page);
        }
        return repository.findAllByOrderByCreatedAtDesc(page);
    }

    /**
     * Enregistre une prediction a partir du DTO (utilise par prediction-service via Feign).
     */
    public PredictionRecord save(PredictionRecordDto dto) {
        PredictionRecord entity = new PredictionRecord();
        entity.setCreatedAt(dto.getCreatedAt() != null ? dto.getCreatedAt() : LocalDateTime.now());
        entity.setModel(dto.getModel());
        entity.setMmPerDayNet(dto.getMmPerDayNet());
        entity.setFao56MmPerDayNet(dto.getFao56MmPerDayNet());
        entity.setOrchardKc(dto.getOrchardKc());
        entity.setDepletionStart(dto.getDepletionStart());
        entity.setIntervalLow(dto.getIntervalLow());
        entity.setIntervalHigh(dto.getIntervalHigh());
        entity.setInTrainingDomain(dto.isInTrainingDomain());
        entity.setRequestedBy(dto.getRequestedBy());
        entity.setFarmerId(dto.getFarmerId());
        entity.setParcelleId(dto.getParcelleId());
        entity.setParcelleName(dto.getParcelleName());
        entity.setLatitude(dto.getLatitude());
        entity.setLongitude(dto.getLongitude());
        entity.setAreaHectares(dto.getAreaHectares());
        entity.setWaterVolumeM3PerDay(dto.getWaterVolumeM3PerDay());
        entity.setLitersPerTreePerDay(dto.getLitersPerTreePerDay());
        entity.setDistanceFromCenterKm(dto.getDistanceFromCenterKm());
        return repository.save(entity);
    }

    public long count() {
        return repository.count();
    }
}
