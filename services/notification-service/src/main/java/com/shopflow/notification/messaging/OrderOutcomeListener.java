package com.shopflow.notification.messaging;

import com.shopflow.common.events.EventMapper;
import com.shopflow.common.events.OrderCancelledEvent;
import com.shopflow.common.events.OrderConfirmedEvent;
import com.shopflow.common.events.Topics;
import com.shopflow.notification.service.NotificationService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class OrderOutcomeListener {

    private final NotificationService notifications;
    private final EventMapper mapper;

    public OrderOutcomeListener(NotificationService notifications, EventMapper mapper) {
        this.notifications = notifications;
        this.mapper = mapper;
    }

    @KafkaListener(topics = Topics.ORDER_CONFIRMED)
    void onOrderConfirmed(String payload) {
        notifications.onOrderConfirmed(mapper.fromJson(payload, OrderConfirmedEvent.class));
    }

    @KafkaListener(topics = Topics.ORDER_CANCELLED)
    void onOrderCancelled(String payload) {
        notifications.onOrderCancelled(mapper.fromJson(payload, OrderCancelledEvent.class));
    }
}
