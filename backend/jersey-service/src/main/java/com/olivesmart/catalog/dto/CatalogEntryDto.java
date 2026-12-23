package com.olivesmart.catalog.dto;

/**
 * Entree d'annotation / tag du catalogue (ecriture JAX-RS en memoire).
 */
public class CatalogEntryDto {

    private String id;
    private String name;
    private String tag;

    public CatalogEntryDto() {
    }

    public CatalogEntryDto(String id, String name, String tag) {
        this.id = id;
        this.name = name;
        this.tag = tag;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getTag() {
        return tag;
    }

    public void setTag(String tag) {
        this.tag = tag;
    }
}
