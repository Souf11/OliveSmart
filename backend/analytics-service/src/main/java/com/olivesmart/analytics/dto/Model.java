package com.olivesmart.analytics.dto;

/**
 * Modele OliveSmart expose par GraphQL (type {@code Model}).
 *
 * <p>Les champs metriques (mae, rmse, r2, wape, bias) sont optionnels : ils
 * peuvent provenir du data-service ou du contenu de run.json renvoye par le
 * ml-model-service.</p>
 */
public class Model {

    private String name;
    private String family;
    private Boolean selected;
    private Float mae;
    private Float rmse;
    private Float r2;
    private Float wape;
    private Float bias;

    public Model() {
    }

    public Model(String name, String family, Boolean selected) {
        this.name = name;
        this.family = family;
        this.selected = selected;
    }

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
