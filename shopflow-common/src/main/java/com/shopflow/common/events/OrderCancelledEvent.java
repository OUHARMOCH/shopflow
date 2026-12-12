package com.shopflow.common.events;

import java.time.Instant;
import java.util.UUID;

public record OrderCancelledEvent(
        UUID eventId,
        Instant occurredAt,
        UUID orderId,
        String reference,
        String userId,
        String customerEmail,
        String reason) implements SagaEvent {
}
