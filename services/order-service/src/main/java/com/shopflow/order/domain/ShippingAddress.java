package com.shopflow.order.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** Adresse figée au moment de la commande : la modifier dans le profil ne change pas les commandes passées. */
@Embeddable
public class ShippingAddress {

    @Column(name = "ship_full_name", nullable = false)
    private String fullName;

    @Column(name = "ship_phone", nullable = false)
    private String phone;

    @Column(name = "ship_street", nullable = false)
    private String street;

    @Column(name = "ship_city", nullable = false)
    private String city;

    @Column(name = "ship_postal_code", nullable = false)
    private String postalCode;

    protected ShippingAddress() {
    }

    public ShippingAddress(String fullName, String phone, String street, String city, String postalCode) {
        this.fullName = fullName;
        this.phone = phone;
        this.street = street;
        this.city = city;
        this.postalCode = postalCode;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhone() {
        return phone;
    }

    public String getStreet() {
        return street;
    }

    public String getCity() {
        return city;
    }

    public String getPostalCode() {
        return postalCode;
    }
}
