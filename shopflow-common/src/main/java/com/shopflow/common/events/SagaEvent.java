package com.shopflow.common.events;

import java.time.Instant;
import java.util.UUID;

/** Contrat commun à tous les événements de la saga : la clé Kafka est toujours orderId. */
public interface SagaEvent {

    UUID eventId();

    Instant occurredAt();

    UUID orderId();
}
