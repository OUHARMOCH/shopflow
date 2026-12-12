package com.shopflow.common.events;

import java.time.Instant;
import java.util.UUID;

public record PaymentCompletedEvent(
        UUID eventId,
        Instant occurredAt,
        UUID orderId,
        UUID paymentId,
        String transactionRef) implements SagaEvent {
}
