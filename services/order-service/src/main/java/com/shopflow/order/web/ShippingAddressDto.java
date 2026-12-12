package com.shopflow.order.web;

import com.shopflow.order.domain.ShippingAddress;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ShippingAddressDto(
        @NotBlank @Size(min = 3, max = 120) String fullName,
        @Pattern(regexp = "^0[5-7](\\s?\\d{2}){4}$", message = "Numéro marocain attendu (ex. 06 12 34 56 78)") String phone,
        @NotBlank @Size(min = 5, max = 200) String street,
        @NotBlank @Size(max = 80) String city,
        @Pattern(regexp = "^\\d{5}$", message = "5 chiffres attendus") String postalCode) {

    public ShippingAddress toEntity() {
        return new ShippingAddress(fullName.trim(), phone.trim(), street.trim(), city.trim(), postalCode.trim());
    }

    public static ShippingAddressDto from(ShippingAddress a) {
        return new ShippingAddressDto(a.getFullName(), a.getPhone(), a.getStreet(), a.getCity(), a.getPostalCode());
    }
}
