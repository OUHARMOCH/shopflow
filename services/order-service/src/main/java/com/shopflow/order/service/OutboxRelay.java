package com.shopflow.order.service;

import com.shopflow.common.kafka.EventPublisher;
import com.shopflow.order.domain.OutboxEvent;
import com.shopflow.order.repository.OutboxRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Relais de l'outbox : publie sur Kafka les événements en attente, dans l'ordre d'écriture.
 * En cas d'échec, la transaction est annulée et le lot sera retenté au prochain passage ;
 * un éventuel doublon est ignoré par les consommateurs grâce aux eventId déterministes.
 */
@Component
public class OutboxRelay {

    private static final Logger log = LoggerFactory.getLogger(OutboxRelay.class);
    private static final int BATCH_SIZE = 50;

    private final OutboxRepository outbox;
    private final EventPublisher publisher;

    public OutboxRelay(OutboxRepository outbox, EventPublisher publisher) {
        this.outbox = outbox;
        this.publisher = publisher;
    }

    @Scheduled(fixedDelayString = "${shopflow.outbox.poll-interval-ms:500}")
    @Transactional
    public void relay() {
        List<OutboxEvent> batch = outbox.lockNextBatch(BATCH_SIZE);
        for (OutboxEvent event : batch) {
            publisher.publishRaw(event.getTopic(), event.getAggregateId().toString(), event.getPayload());
            event.markPublished();
        }
        if (!batch.isEmpty()) {
            log.debug("{} événement(s) relayé(s) depuis l'outbox", batch.size());
        }
    }
}
