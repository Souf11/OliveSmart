package com.olivesmart.data.dto;

import java.time.LocalDate;

/**
 * Statistiques agregees renvoyees par GET /api/data/stats.
 */
public class StatsDto {

    private long weatherCount;
    private long predictionCount;
    private long modelCount;
    private LocalDate weatherMinDate;
    private LocalDate weatherMaxDate;

    public StatsDto() {
    }

    public StatsDto(long weatherCount, long predictionCount, long modelCount,
                    LocalDate weatherMinDate, LocalDate weatherMaxDate) {
        this.weatherCount = weatherCount;
        this.predictionCount = predictionCount;
        this.modelCount = modelCount;
        this.weatherMinDate = weatherMinDate;
        this.weatherMaxDate = weatherMaxDate;
    }

    public long getWeatherCount() {
        return weatherCount;
    }

    public void setWeatherCount(long weatherCount) {
        this.weatherCount = weatherCount;
    }

    public long getPredictionCount() {
        return predictionCount;
    }

    public void setPredictionCount(long predictionCount) {
        this.predictionCount = predictionCount;
    }

    public long getModelCount() {
        return modelCount;
    }

    public void setModelCount(long modelCount) {
        this.modelCount = modelCount;
    }

    public LocalDate getWeatherMinDate() {
        return weatherMinDate;
    }

    public void setWeatherMinDate(LocalDate weatherMinDate) {
        this.weatherMinDate = weatherMinDate;
    }

    public LocalDate getWeatherMaxDate() {
        return weatherMaxDate;
    }

    public void setWeatherMaxDate(LocalDate weatherMaxDate) {
        this.weatherMaxDate = weatherMaxDate;
    }
}
