package com.shopflow.payment.messaging;

import com.shopflow.common.events.EventMapper;
import com.shopflow.common.events.StockReservedEvent;
import com.shopflow.common.events.Topics;
import com.shopflow.payment.service.PaymentService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class StockEventsListener {

    private final PaymentService payments;
    private final EventMapper mapper;

    public StockEventsListener(PaymentService payments, EventMapper mapper) {
        this.payments = payments;
        this.mapper = mapper;
    }

    @KafkaListener(topics = Topics.STOCK_RESERVED)
    void onStockReserved(String payload) {
        payments.handleStockReserved(mapper.fromJson(payload, StockReservedEvent.class));
    }
}
