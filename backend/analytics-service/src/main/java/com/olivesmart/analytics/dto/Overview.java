package com.olivesmart.analytics.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * Vue d'ensemble de l'etat analytique OliveSmart (type GraphQL {@code Overview}).
 *
 * <p>Combine les statistiques du data-service, le catalogue des modeles et le
 * modele selectionne par le ml-model-service.</p>
 */
public class Overview {

    private String selectedModel;
    private Integer weatherRecords;
    private Integer predictions;
    private List<Model> models = new ArrayList<>();

    public Overview() {
    }

    public String getSelectedModel() {
        return selectedModel;
    }

    public void setSelectedModel(String selectedModel) {
        this.selectedModel = selectedModel;
    }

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

    public List<Model> getModels() {
        return models;
    }

    public void setModels(List<Model> models) {
        this.models = models;
    }
}
