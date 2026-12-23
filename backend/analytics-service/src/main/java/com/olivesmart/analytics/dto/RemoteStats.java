package com.olivesmart.analytics.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Representation tolérante des statistiques renvoyees par le data-service
 * ({@code GET /api/data/stats}). Les noms de champs varient selon
 * l'implementation : plusieurs alias sont donc acceptes et les champs inconnus
 * sont ignores.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class RemoteStats {

    @JsonAlias({"weather_records", "records", "weatherCount"})
    private Integer weatherRecords;

    @JsonAlias({"predictionsCount", "nPredictions"})
    private Integer predictions;

    @JsonAlias({"total", "n"})
    private Integer count;

    @JsonAlias({"avg_mm_per_day_net", "avgMmPerDay", "avg"})
    private Float avgMmPerDayNet;

    @JsonAlias({"max_mm_per_day_net", "maxMmPerDay", "max"})
    private Float maxMmPerDayNet;

    @JsonAlias({"min_mm_per_day_net", "minMmPerDay", "min"})
    private Float minMmPerDayNet;

    public Integer getWeatherRecords() {
        return weatherRecords;
    }

    public void setWeatherRecords(Integer weatherRecords) {
        this.weatherRecords = weatherRecords;
    }

    public Integer getPredictions() {
        return predictions;
    }

    public void setPredictions(Integer predictions) {
        this.predictions = predictions;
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
