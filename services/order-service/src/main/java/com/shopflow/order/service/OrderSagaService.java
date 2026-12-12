package com.shopflow.order.service;

import com.shopflow.common.events.EventIds;
import com.shopflow.common.events.OrderCancelledEvent;
import com.shopflow.common.events.OrderConfirmedEvent;
import com.shopflow.common.events.PaymentCompletedEvent;
import com.shopflow.common.events.PaymentFailedEvent;
import com.shopflow.common.events.SagaEvent;
import com.shopflow.common.events.StockRejectedEvent;
import com.shopflow.common.events.StockReservedEvent;
import com.shopflow.common.events.Topics;
import com.shopflow.common.idempotency.ProcessedEventStore;
import com.shopflow.order.domain.Order;
import com.shopflow.order.domain.OrderStatus;
import com.shopflow.order.repository.OrderRepository;
import java.time.Instant;
import java.util.function.Consumer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Orchestration par chorégraphie : l'Order Service réagit aux résultats du stock et du paiement,
 * fait avancer la commande et annonce son issue (order.confirmed ou order.cancelled).
 */
@Service
@Transactional
public class OrderSagaService {

    private static final Logger log = LoggerFactory.getLogger(OrderSagaService.class);

    private final OrderRepository orders;
    private final ProcessedEventStore processedEvents;
    private final OutboxService outbox;

    public OrderSagaService(OrderRepository orders, ProcessedEventStore processedEvents, OutboxService outbox) {
        this.orders = orders;
        this.processedEvents = processedEvents;
        this.outbox = outbox;
    }

    public void onStockReserved(StockReservedEvent event) {
        handle(event, order -> order.transitionTo(OrderStatus.STOCK_RESERVED, null));
    }

    public void onStockRejected(StockRejectedEvent event) {
        handle(event, order -> cancel(order, event.reason()));
    }

    public void onPaymentCompleted(PaymentCompletedEvent event) {
        handle(event, order -> {
            if (order.transitionTo(OrderStatus.CONFIRMED, null)) {
                outbox.enqueue(Topics.ORDER_CONFIRMED, new OrderConfirmedEvent(
                        EventIds.of(order.getId(), Topics.ORDER_CONFIRMED), Instant.now(), order.getId(),
                        order.getReference(), order.getUserId(), order.getCustomerEmail(), order.getTotalAmount()));
            }
        });
    }

    public void onPaymentFailed(PaymentFailedEvent event) {
        handle(event, order -> cancel(order, event.reason()));
    }

    private void cancel(Order order, String reason) {
        if (order.transitionTo(OrderStatus.CANCELLED, reason)) {
            outbox.enqueue(Topics.ORDER_CANCELLED, new OrderCancelledEvent(
                    EventIds.of(order.getId(), Topics.ORDER_CANCELLED), Instant.now(), order.getId(),
                    order.getReference(), order.getUserId(), order.getCustomerEmail(), reason));
        }
    }

    private void handle(SagaEvent event, Consumer<Order> step) {
        if (!processedEvents.markProcessed(event.eventId())) {
            log.debug("Événement {} déjà traité, ignoré", event.eventId());
            return;
        }
        orders.findById(event.orderId()).ifPresentOrElse(order -> {
            if (order.getStatus().isFinal()) {
                log.warn("Commande {} déjà {}, événement {} ignoré", order.getReference(), order.getStatus(),
                        event.getClass().getSimpleName());
                return;
            }
            step.accept(order);
            log.info("Commande {} → {}", order.getReference(), order.getStatus());
        }, () -> log.warn("Événement pour une commande inconnue : {}", event.orderId()));
    }
}
