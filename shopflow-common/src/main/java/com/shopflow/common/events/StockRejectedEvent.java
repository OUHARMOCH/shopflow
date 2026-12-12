package com.shopflow.common.events;

import java.time.Instant;
import java.util.UUID;

public record StockRejectedEvent(UUID eventId, Instant occurredAt, UUID orderId, String reason) implements SagaEvent {
}
