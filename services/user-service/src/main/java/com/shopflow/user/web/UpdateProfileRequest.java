package com.shopflow.user.web;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(max = 60) String firstName,
        @NotBlank @Size(max = 60) String lastName,
        @Pattern(regexp = "^$|^0[5-7](\\s?\\d{2}){4}$", message = "Numéro marocain attendu (ex. 06 12 34 56 78)") String phone) {
}
