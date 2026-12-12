package com.shopflow.product.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

/** Création ou modification d'un produit depuis le back-office (rôle ADMIN). */
public record ProductRequest(
        @NotBlank @Size(max = 40) String sku,
        @NotBlank @Size(max = 200) String name,
        @Size(max = 4000) String description,
        @NotNull @DecimalMin("0.0") BigDecimal price,
        @DecimalMin("0.0") BigDecimal oldPrice,
        @Size(max = 500) String imageUrl,
        @NotBlank String categorySlug,
        boolean featured,
        boolean active,
        @Min(0) int initialStock,
        @Valid List<Spec> specs) {

    public record Spec(@NotBlank @Size(max = 80) String label, @NotBlank @Size(max = 200) String value) {
    }
}
