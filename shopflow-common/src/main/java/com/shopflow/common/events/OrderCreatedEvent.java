package com.shopflow.common.events;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderCreatedEvent(
        UUID eventId,
        Instant occurredAt,
        UUID orderId,
        String reference,
        String userId,
        String customerEmail,
        List<OrderLine> items,
        BigDecimal totalAmount,
        String paymentMethod) implements SagaEvent {
}
