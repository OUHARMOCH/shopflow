package com.shopflow.product.web;

import com.shopflow.product.domain.Product;
import com.shopflow.product.domain.ProductSpec;
import com.shopflow.product.domain.StockStatus;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/** Vue publique d'un produit : même forme que le type Product du frontend. */
public record ProductResponse(
        UUID id,
        String sku,
        String name,
        String description,
        BigDecimal price,
        BigDecimal oldPrice,
        String imageUrl,
        String categorySlug,
        String categoryName,
        boolean featured,
        BigDecimal rating,
        int reviewCount,
        int availableStock,
        StockStatus stockStatus,
        Map<String, String> specs) {

    public static ProductResponse detailed(Product p) {
        Map<String, String> specs = new LinkedHashMap<>();
        for (ProductSpec spec : p.getSpecs()) {
            specs.put(spec.getLabel(), spec.getValue());
        }
        return from(p, specs);
    }

    private static ProductResponse from(Product p, Map<String, String> specs) {
        int available = p.getInventory() == null ? 0 : p.getInventory().getAvailable();
        return new ProductResponse(
                p.getId(), p.getSku(), p.getName(), p.getDescription(), p.getPrice(), p.getOldPrice(), p.getImageUrl(),
                p.getCategory().getSlug(), p.getCategory().getName(), p.isFeatured(), p.getRating(), p.getReviewCount(),
                available, StockStatus.of(available), specs);
    }
}
