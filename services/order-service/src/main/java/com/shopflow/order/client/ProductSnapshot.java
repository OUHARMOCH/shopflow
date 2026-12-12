package com.shopflow.order.client;

import java.math.BigDecimal;
import java.util.UUID;

/** Ce que l'Order Service lit du catalogue : uniquement les champs utiles à la commande. */
public record ProductSnapshot(UUID id, String name, BigDecimal price, int availableStock, String stockStatus) {

    public boolean isOutOfStock() {
        return "OUT_OF_STOCK".equals(stockStatus);
    }
}
