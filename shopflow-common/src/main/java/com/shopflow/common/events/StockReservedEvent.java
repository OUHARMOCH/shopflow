package com.shopflow.common.events;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record StockReservedEvent(
        UUID eventId,
        Instant occurredAt,
        UUID orderId,
        String reference,
        String userId,
        BigDecimal totalAmount,
        String paymentMethod) implements SagaEvent {
}
