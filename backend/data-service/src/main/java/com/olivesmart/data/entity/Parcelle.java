package com.olivesmart.data.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "parcelle")
public class Parcelle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "farmer_id", nullable = false)
    private Long farmerId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "location_name")
    private String locationName;

    @Column(name = "latitude", nullable = false)
    private Double latitude;

    @Column(name = "longitude", nullable = false)
    private Double longitude;

    @Column(name = "area_hectares", nullable = false)
    private Double areaHectares;

    @Column(name = "olive_variety")
    private String oliveVariety;

    @Column(name = "tree_count")
    private Integer treeCount;

    @Column(name = "irrigation_system")
    private String irrigationSystem;

    @Column(name = "orchard_kc")
    private Double orchardKc;

    @Column(name = "in_studied_zone", nullable = false)
    private boolean inStudiedZone;

    @Column(name = "distance_from_center_km")
    private Double distanceFromCenterKm;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Parcelle() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getFarmerId() {
        return farmerId;
    }

    public void setFarmerId(Long farmerId) {
        this.farmerId = farmerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLocationName() {
        return locationName;
    }

    public void setLocationName(String locationName) {
        this.locationName = locationName;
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

    public String getOliveVariety() {
        return oliveVariety;
    }

    public void setOliveVariety(String oliveVariety) {
        this.oliveVariety = oliveVariety;
    }

    public Integer getTreeCount() {
        return treeCount;
    }

    public void setTreeCount(Integer treeCount) {
        this.treeCount = treeCount;
    }

    public String getIrrigationSystem() {
        return irrigationSystem;
    }

    public void setIrrigationSystem(String irrigationSystem) {
        this.irrigationSystem = irrigationSystem;
    }

    public Double getOrchardKc() {
        return orchardKc;
    }

    public void setOrchardKc(Double orchardKc) {
        this.orchardKc = orchardKc;
    }

    public boolean isInStudiedZone() {
        return inStudiedZone;
    }

    public void setInStudiedZone(boolean inStudiedZone) {
        this.inStudiedZone = inStudiedZone;
    }

    public Double getDistanceFromCenterKm() {
        return distanceFromCenterKm;
    }

    public void setDistanceFromCenterKm(Double distanceFromCenterKm) {
        this.distanceFromCenterKm = distanceFromCenterKm;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
