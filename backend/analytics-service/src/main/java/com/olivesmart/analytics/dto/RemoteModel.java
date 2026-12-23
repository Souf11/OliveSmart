package com.olivesmart.analytics.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Representation tolérante d'un modele tel que renvoye par le data-service
 * ({@code GET /api/data/models}). Les champs inconnus sont ignores et les
 * metriques sont optionnelles afin de ne jamais faire echouer la deserialisation.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class RemoteModel {

    private String name;
    private String family;
    private Boolean selected;

    @JsonAlias({"MAE"})
    private Float mae;

    @JsonAlias({"RMSE"})
    private Float rmse;

    @JsonAlias({"R2"})
    private Float r2;

    @JsonAlias({"WAPE"})
    private Float wape;

    private Float bias;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getFamily() {
        return family;
    }

    public void setFamily(String family) {
        this.family = family;
    }

    public Boolean getSelected() {
        return selected;
    }

    public void setSelected(Boolean selected) {
        this.selected = selected;
    }

    public Float getMae() {
        return mae;
    }

    public void setMae(Float mae) {
        this.mae = mae;
    }

    public Float getRmse() {
        return rmse;
    }

    public void setRmse(Float rmse) {
        this.rmse = rmse;
    }

    public Float getR2() {
        return r2;
    }

    public void setR2(Float r2) {
        this.r2 = r2;
    }

    public Float getWape() {
        return wape;
    }

    public void setWape(Float wape) {
        this.wape = wape;
    }

    public Float getBias() {
        return bias;
    }

    public void setBias(Float bias) {
        this.bias = bias;
    }
}
