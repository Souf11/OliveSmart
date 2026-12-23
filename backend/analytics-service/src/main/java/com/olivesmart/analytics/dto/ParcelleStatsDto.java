package com.olivesmart.analytics.dto;

public class ParcelleStatsDto {

    private Long parcelleId;
    private String parcelleName;
    private Float areaHectares;
    private Integer predictionCount;
    private Float avgMmPerDayNet;
    private Float avgWaterVolumeM3PerDay;
    private Float latestMmPerDayNet;
    private Float latestWaterVolumeM3PerDay;

    public ParcelleStatsDto() {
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

    public Float getAreaHectares() {
        return areaHectares;
    }

    public void setAreaHectares(Float areaHectares) {
        this.areaHectares = areaHectares;
    }

    public Integer getPredictionCount() {
        return predictionCount;
    }

    public void setPredictionCount(Integer predictionCount) {
        this.predictionCount = predictionCount;
    }

    public Float getAvgMmPerDayNet() {
        return avgMmPerDayNet;
    }

    public void setAvgMmPerDayNet(Float avgMmPerDayNet) {
        this.avgMmPerDayNet = avgMmPerDayNet;
    }

    public Float getAvgWaterVolumeM3PerDay() {
        return avgWaterVolumeM3PerDay;
    }

    public void setAvgWaterVolumeM3PerDay(Float avgWaterVolumeM3PerDay) {
        this.avgWaterVolumeM3PerDay = avgWaterVolumeM3PerDay;
    }

    public Float getLatestMmPerDayNet() {
        return latestMmPerDayNet;
    }

    public void setLatestMmPerDayNet(Float latestMmPerDayNet) {
        this.latestMmPerDayNet = latestMmPerDayNet;
    }

    public Float getLatestWaterVolumeM3PerDay() {
        return latestWaterVolumeM3PerDay;
    }

    public void setLatestWaterVolumeM3PerDay(Float latestWaterVolumeM3PerDay) {
        this.latestWaterVolumeM3PerDay = latestWaterVolumeM3PerDay;
    }
}
