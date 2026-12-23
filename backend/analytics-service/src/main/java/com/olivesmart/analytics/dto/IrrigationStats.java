package com.olivesmart.analytics.dto;

import java.util.List;

public class IrrigationStats {

    private Integer totalParcelles;
    private Float totalAreaHectares;
    private Integer totalPredictions;
    private Float avgMmPerDayNet;
    private Float maxMmPerDayNet;
    private Float minMmPerDayNet;
    private Float totalDailyWaterM3;
    private Float avgDailyWaterM3;
    private List<ParcelleStatsDto> byParcelle;

    public IrrigationStats() {
    }

    public Integer getTotalParcelles() {
        return totalParcelles;
    }

    public void setTotalParcelles(Integer totalParcelles) {
        this.totalParcelles = totalParcelles;
    }

    public Float getTotalAreaHectares() {
        return totalAreaHectares;
    }

    public void setTotalAreaHectares(Float totalAreaHectares) {
        this.totalAreaHectares = totalAreaHectares;
    }

    public Integer getTotalPredictions() {
        return totalPredictions;
    }

    public void setTotalPredictions(Integer totalPredictions) {
        this.totalPredictions = totalPredictions;
    }

    public Float getAvgMmPerDayNet() {
        return avgMmPerDayNet;
    }

    public void setAvgMmPerDayNet(Float avgMmPerDayNet) {
        this.avgMmPerDayNet = avgMmPerDayNet;
    }

    public Float getMaxMmPerDayNet() {
        return maxMmPerDayNet;
    }

    public void setMaxMmPerDayNet(Float maxMmPerDayNet) {
        this.maxMmPerDayNet = maxMmPerDayNet;
    }

    public Float getMinMmPerDayNet() {
        return minMmPerDayNet;
    }

    public void setMinMmPerDayNet(Float minMmPerDayNet) {
        this.minMmPerDayNet = minMmPerDayNet;
    }

    public Float getTotalDailyWaterM3() {
        return totalDailyWaterM3;
    }

    public void setTotalDailyWaterM3(Float totalDailyWaterM3) {
        this.totalDailyWaterM3 = totalDailyWaterM3;
    }

    public Float getAvgDailyWaterM3() {
        return avgDailyWaterM3;
    }

    public void setAvgDailyWaterM3(Float avgDailyWaterM3) {
        this.avgDailyWaterM3 = avgDailyWaterM3;
    }

    public List<ParcelleStatsDto> getByParcelle() {
        return byParcelle;
    }

    public void setByParcelle(List<ParcelleStatsDto> byParcelle) {
        this.byParcelle = byParcelle;
    }
}
