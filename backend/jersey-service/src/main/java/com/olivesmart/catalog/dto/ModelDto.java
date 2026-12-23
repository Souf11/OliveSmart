package com.olivesmart.catalog.dto;

import java.util.Objects;

/**
 * Representation d'un modele du catalogue OliveSmart.
 * Correspond a un element renvoye par GET /models du ml-model-service.
 */
public class ModelDto {

    private String name;
    private String family;
    private boolean selected;

    public ModelDto() {
    }

    public ModelDto(String name, String family, boolean selected) {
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

    public boolean isSelected() {
        return selected;
    }

    public void setSelected(boolean selected) {
        this.selected = selected;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof ModelDto)) {
            return false;
        }
        ModelDto modelDto = (ModelDto) o;
        return selected == modelDto.selected
                && Objects.equals(name, modelDto.name)
                && Objects.equals(family, modelDto.family);
    }

    @Override
    public int hashCode() {
        return Objects.hash(name, family, selected);
    }

    @Override
    public String toString() {
        return "ModelDto{name='" + name + "', family='" + family + "', selected=" + selected + '}';
    }
}
