package com.shopflow.user.web;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.shopflow.user.domain.Address;
import java.util.UUID;

/** Même forme que le type Address du frontend (champ isDefault). */
public record AddressResponse(UUID id, String label, @JsonProperty("isDefault") boolean isDefault, String fullName, String phone,
                              String street, String city, String postalCode) {

    public static AddressResponse from(Address a) {
        return new AddressResponse(a.getId(), a.getLabel(), a.isDefault(), a.getFullName(), a.getPhone(),
                a.getStreet(), a.getCity(), a.getPostalCode());
    }
}
