package com.shopflow.product.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** Une ligne de caractéristique affichée sur la fiche produit (ex. « Autonomie » → « 30 heures »). */
@Embeddable
public class ProductSpec {

    @Column(name = "label", nullable = false)
    private String label;

    @Column(name = "value", nullable = false)
    private String value;

    protected ProductSpec() {
    }

    public ProductSpec(String label, String value) {
        this.label = label;
        this.value = value;
    }

    public String getLabel() {
        return label;
    }

    public String getValue() {
        return value;
    }
}
