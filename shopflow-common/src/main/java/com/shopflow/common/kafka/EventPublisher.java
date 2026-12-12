package com.shopflow.common.kafka;

import com.shopflow.common.events.EventMapper;
import com.shopflow.common.events.SagaEvent;
import java.time.Duration;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.springframework.kafka.core.KafkaTemplate;

/**
 * Publie un événement de manière synchrone (accusé de réception du broker attendu).
 * Appelé dans une transaction : si Kafka ne confirme pas, la transaction est annulée et le message rejoué.
 */
public class EventPublisher {

    private static final Duration SEND_TIMEOUT = Duration.ofSeconds(10);

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final EventMapper eventMapper;

    public EventPublisher(KafkaTemplate<String, String> kafkaTemplate, EventMapper eventMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.eventMapper = eventMapper;
    }

    public void publish(String topic, SagaEvent event) {
        publishRaw(topic, event.orderId().toString(), eventMapper.toJson(event));
    }

    public void publishRaw(String topic, String key, String payload) {
        try {
            kafkaTemplate.send(topic, key, payload).get(SEND_TIMEOUT.toMillis(), TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Publication interrompue sur " + topic, e);
        } catch (ExecutionException | TimeoutException e) {
            throw new IllegalStateException("Kafka n'a pas confirmé la publication sur " + topic, e);
        }
    }
}
