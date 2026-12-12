package com.shopflow.order.domain;

import java.util.Map;
import java.util.Set;

/**
 * Cycle de vie d'une commande, piloté par les événements de la saga :
 * PENDING → STOCK_RESERVED → CONFIRMED, avec annulation possible tant que la commande n'est pas confirmée.
 */
public enum OrderStatus {
    PENDING,
    STOCK_RESERVED,
    CONFIRMED,
    CANCELLED;

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED = Map.of(
            PENDING, Set.of(STOCK_RESERVED, CANCELLED),
            STOCK_RESERVED, Set.of(CONFIRMED, CANCELLED),
            CONFIRMED, Set.of(),
            CANCELLED, Set.of());

    public boolean canTransitionTo(OrderStatus next) {
        return ALLOWED.get(this).contains(next);
    }

    public boolean isFinal() {
        return this == CONFIRMED || this == CANCELLED;
    }
}
