package com.shopflow.common.events;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record OrderConfirmedEvent(
        UUID eventId,
        Instant occurredAt,
        UUID orderId,
        String reference,
        String userId,
        String customerEmail,
        BigDecimal totalAmount) implements SagaEvent {
}
