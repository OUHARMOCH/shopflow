package com.shopflow.order.messaging;

import com.shopflow.common.events.EventMapper;
import com.shopflow.common.events.PaymentCompletedEvent;
import com.shopflow.common.events.PaymentFailedEvent;
import com.shopflow.common.events.StockRejectedEvent;
import com.shopflow.common.events.StockReservedEvent;
import com.shopflow.common.events.Topics;
import com.shopflow.order.service.OrderSagaService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class SagaEventsListener {

    private final OrderSagaService saga;
    private final EventMapper mapper;

    public SagaEventsListener(OrderSagaService saga, EventMapper mapper) {
        this.saga = saga;
        this.mapper = mapper;
    }

    @KafkaListener(topics = Topics.STOCK_RESERVED)
    void onStockReserved(String payload) {
        saga.onStockReserved(mapper.fromJson(payload, StockReservedEvent.class));
    }

    @KafkaListener(topics = Topics.STOCK_REJECTED)
    void onStockRejected(String payload) {
        saga.onStockRejected(mapper.fromJson(payload, StockRejectedEvent.class));
    }

    @KafkaListener(topics = Topics.PAYMENT_COMPLETED)
    void onPaymentCompleted(String payload) {
        saga.onPaymentCompleted(mapper.fromJson(payload, PaymentCompletedEvent.class));
    }

    @KafkaListener(topics = Topics.PAYMENT_FAILED)
    void onPaymentFailed(String payload) {
        saga.onPaymentFailed(mapper.fromJson(payload, PaymentFailedEvent.class));
    }
}
