package com.shopflow.product.messaging;

import com.shopflow.common.events.EventMapper;
import com.shopflow.common.events.OrderCancelledEvent;
import com.shopflow.common.events.OrderConfirmedEvent;
import com.shopflow.common.events.OrderCreatedEvent;
import com.shopflow.common.events.Topics;
import com.shopflow.product.service.InventoryService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/** Point d'entrée Kafka : traduit chaque message en appel métier, sans logique propre. */
@Component
public class OrderEventsListener {

    private final InventoryService inventoryService;
    private final EventMapper mapper;

    public OrderEventsListener(InventoryService inventoryService, EventMapper mapper) {
        this.inventoryService = inventoryService;
        this.mapper = mapper;
    }

    @KafkaListener(topics = Topics.ORDER_CREATED)
    void onOrderCreated(String payload) {
        inventoryService.reserve(mapper.fromJson(payload, OrderCreatedEvent.class));
    }

    @KafkaListener(topics = Topics.ORDER_CANCELLED)
    void onOrderCancelled(String payload) {
        inventoryService.release(mapper.fromJson(payload, OrderCancelledEvent.class));
    }

    @KafkaListener(topics = Topics.ORDER_CONFIRMED)
    void onOrderConfirmed(String payload) {
        inventoryService.commit(mapper.fromJson(payload, OrderConfirmedEvent.class));
    }
}
