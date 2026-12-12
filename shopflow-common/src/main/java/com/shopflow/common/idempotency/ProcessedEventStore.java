package com.shopflow.common.idempotency;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Garantie « exactement une fois » côté consommateur : Kafka peut livrer un message deux fois,
 * on enregistre donc chaque eventId traité, dans la même transaction que l'effet métier.
 * Chaque service possède sa table processed_events (créée par sa migration Flyway).
 */
public class ProcessedEventStore {

    private final JdbcTemplate jdbcTemplate;

    public ProcessedEventStore(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /** @return true si l'événement est nouveau (à traiter), false si c'est un doublon déjà traité. */
    public boolean markProcessed(UUID eventId) {
        int inserted = jdbcTemplate.update(
                "INSERT INTO processed_events (event_id, processed_at) VALUES (?, now()) ON CONFLICT (event_id) DO NOTHING",
                eventId);
        return inserted == 1;
    }
}
