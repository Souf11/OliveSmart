package com.olivesmart.analytics.dto;

/**
 * Statistiques agregees des predictions de besoin net d'irrigation (type
 * GraphQL {@code PredictionStats}). Les valeurs sont exprimees en mm/jour.
 */
public class PredictionStats {

    private Integer count;
    private Float avgMmPerDayNet;
    private Float maxMmPerDayNet;
    private Float minMmPerDayNet;

    public PredictionStats() {
    }

    public Integer getCount() {
        return count;
    }

    public void setCount(Integer count) {
        this.count = count;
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
}
