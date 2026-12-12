package com.shopflow.payment.web;

import com.shopflow.payment.domain.Payment;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record PaymentResponse(UUID id, UUID orderId, BigDecimal amount, String method, Payment.Status status,
                              String transactionRef, String failureReason, Instant createdAt) {

    public static PaymentResponse from(Payment p) {
        return new PaymentResponse(p.getId(), p.getOrderId(), p.getAmount(), p.getMethod(), p.getStatus(),
                p.getTransactionRef(), p.getFailureReason(), p.getCreatedAt());
    }
}
