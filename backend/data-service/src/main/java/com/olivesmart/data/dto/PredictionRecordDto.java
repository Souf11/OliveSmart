package com.olivesmart.data.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

/**
 * DTO d'entree pour l'enregistrement d'une prediction (POST /api/data/predictions).
 * Evite d'exposer directement l'entite JPA PredictionRecord.
 */
public class PredictionRecordDto {

    private LocalDateTime createdAt;

    @NotBlank(message = "Le nom du modele est obligatoire")
    private String model;

    private Double mmPerDayNet;

    private Double fao56MmPerDayNet;

    private Double orchardKc;

    private Double depletionStart;

    private Double intervalLow;

    private Double intervalHigh;

    private boolean inTrainingDomain;

    private String requestedBy;

    private Long farmerId;

    private Long parcelleId;

    private String parcelleName;

    private Double latitude;

    private Double longitude;

    private Double areaHectares;

    private Double waterVolumeM3PerDay;

    private Double litersPerTreePerDay;

    private Double distanceFromCenterKm;

    public PredictionRecordDto() {
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public Double getMmPerDayNet() {
        return mmPerDayNet;
    }

    public void setMmPerDayNet(Double mmPerDayNet) {
        this.mmPerDayNet = mmPerDayNet;
    }

    public Double getFao56MmPerDayNet() {
        return fao56MmPerDayNet;
    }

    public void setFao56MmPerDayNet(Double fao56MmPerDayNet) {
        this.fao56MmPerDayNet = fao56MmPerDayNet;
    }

    public Double getOrchardKc() {
        return orchardKc;
    }

    public void setOrchardKc(Double orchardKc) {
        this.orchardKc = orchardKc;
    }

    public Double getDepletionStart() {
        return depletionStart;
    }

    public void setDepletionStart(Double depletionStart) {
        this.depletionStart = depletionStart;
    }

    public Double getIntervalLow() {
        return intervalLow;
    }

    public void setIntervalLow(Double intervalLow) {
        this.intervalLow = intervalLow;
    }

    public Double getIntervalHigh() {
        return intervalHigh;
    }

    public void setIntervalHigh(Double intervalHigh) {
        this.intervalHigh = intervalHigh;
    }

    public boolean isInTrainingDomain() {
        return inTrainingDomain;
    }

    public void setInTrainingDomain(boolean inTrainingDomain) {
        this.inTrainingDomain = inTrainingDomain;
    }

    public String getRequestedBy() {
        return requestedBy;
    }

    public void setRequestedBy(String requestedBy) {
        this.requestedBy = requestedBy;
    }

    public Long getFarmerId() {
        return farmerId;
    }

    public void setFarmerId(Long farmerId) {
        this.farmerId = farmerId;
    }

    public Long getParcelleId() {
        return parcelleId;
    }

    public void setParcelleId(Long parcelleId) {
        this.parcelleId = parcelleId;
    }

    public String getParcelleName() {
        return parcelleName;
    }

    public void setParcelleName(String parcelleName) {
        this.parcelleName = parcelleName;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Double getAreaHectares() {
        return areaHectares;
    }

    public void setAreaHectares(Double areaHectares) {
        this.areaHectares = areaHectares;
    }

    public Double getWaterVolumeM3PerDay() {
        return waterVolumeM3PerDay;
    }

    public void setWaterVolumeM3PerDay(Double waterVolumeM3PerDay) {
        this.waterVolumeM3PerDay = waterVolumeM3PerDay;
    }

    public Double getLitersPerTreePerDay() {
        return litersPerTreePerDay;
    }

    public void setLitersPerTreePerDay(Double litersPerTreePerDay) {
        this.litersPerTreePerDay = litersPerTreePerDay;
    }

    public Double getDistanceFromCenterKm() {
        return distanceFromCenterKm;
    }

    public void setDistanceFromCenterKm(Double distanceFromCenterKm) {
        this.distanceFromCenterKm = distanceFromCenterKm;
    }
}
