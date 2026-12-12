package com.shopflow.payment.service;

import com.shopflow.common.events.EventIds;
import com.shopflow.common.events.PaymentCompletedEvent;
import com.shopflow.common.events.PaymentFailedEvent;
import com.shopflow.common.events.StockReservedEvent;
import com.shopflow.common.events.Topics;
import com.shopflow.common.kafka.EventPublisher;
import com.shopflow.common.security.CurrentUser;
import com.shopflow.common.web.NotFoundException;
import com.shopflow.payment.domain.Payment;
import com.shopflow.payment.gateway.PaymentGateway;
import com.shopflow.payment.repository.PaymentRepository;
import com.shopflow.payment.web.PaymentResponse;
import java.time.Instant;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Étape « paiement » de la saga, déclenchée par stock.reserved. */
@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository payments;
    private final PaymentGateway gateway;
    private final EventPublisher publisher;

    public PaymentService(PaymentRepository payments, PaymentGateway gateway, EventPublisher publisher) {
        this.payments = payments;
        this.gateway = gateway;
        this.publisher = publisher;
    }

    /**
     * Idempotent par construction : si la commande a déjà un paiement (message rejoué),
     * on republie le même résultat au lieu de débiter une seconde fois.
     */
    @Transactional
    public void handleStockReserved(StockReservedEvent event) {
        Payment payment = payments.findByOrderId(event.orderId()).orElseGet(() -> charge(event));
        publishOutcome(payment);
    }

    @Transactional(readOnly = true)
    public PaymentResponse forOrder(UUID orderId, CurrentUser user) {
        return payments.findByOrderId(orderId)
                .filter(p -> user.admin() || p.getUserId().equals(user.id()))
                .map(PaymentResponse::from)
                .orElseThrow(() -> new NotFoundException("Aucun paiement pour cette commande."));
    }

    private Payment charge(StockReservedEvent event) {
        PaymentGateway.Result result = gateway.charge(event.orderId(), event.totalAmount(), event.paymentMethod());
        Payment payment = result.approved()
                ? Payment.completed(event.orderId(), event.userId(), event.totalAmount(), event.paymentMethod(), result.transactionRef())
                : Payment.failed(event.orderId(), event.userId(), event.totalAmount(), event.paymentMethod(), result.failureReason());
        // saveAndFlush : la contrainte UNIQUE(order_id) est vérifiée avant la publication Kafka.
        payments.saveAndFlush(payment);
        log.info("Paiement {} pour la commande {} ({} MAD)", payment.getStatus(), event.reference(), event.totalAmount());
        return payment;
    }

    private void publishOutcome(Payment payment) {
        UUID orderId = payment.getOrderId();
        if (payment.getStatus() == Payment.Status.COMPLETED) {
            publisher.publish(Topics.PAYMENT_COMPLETED, new PaymentCompletedEvent(
                    EventIds.of(orderId, Topics.PAYMENT_COMPLETED), Instant.now(), orderId, payment.getId(), payment.getTransactionRef()));
        } else {
            publisher.publish(Topics.PAYMENT_FAILED, new PaymentFailedEvent(
                    EventIds.of(orderId, Topics.PAYMENT_FAILED), Instant.now(), orderId, payment.getFailureReason()));
        }
    }
}
