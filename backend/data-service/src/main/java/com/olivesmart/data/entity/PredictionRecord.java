package com.olivesmart.data.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "prediction_record")
public class PredictionRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "model")
    private String model;

    @Column(name = "mm_per_day_net")
    private Double mmPerDayNet;

    @Column(name = "fao56_mm_per_day_net")
    private Double fao56MmPerDayNet;

    @Column(name = "orchard_kc")
    private Double orchardKc;

    @Column(name = "depletion_start")
    private Double depletionStart;

    @Column(name = "interval_low")
    private Double intervalLow;

    @Column(name = "interval_high")
    private Double intervalHigh;

    @Column(name = "in_training_domain")
    private boolean inTrainingDomain;

    @Column(name = "requested_by")
    private String requestedBy;

    @Column(name = "farmer_id")
    private Long farmerId;

    @Column(name = "parcelle_id")
    private Long parcelleId;

    @Column(name = "parcelle_name")
    private String parcelleName;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Column(name = "area_hectares")
    private Double areaHectares;

    @Column(name = "water_volume_m3_per_day")
    private Double waterVolumeM3PerDay;

    @Column(name = "liters_per_tree_per_day")
    private Double litersPerTreePerDay;

    @Column(name = "distance_from_center_km")
    private Double distanceFromCenterKm;

    public PredictionRecord() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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
