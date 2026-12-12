package com.shopflow.payment.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** Un paiement par commande (order_id UNIQUE en base) : impossible de débiter deux fois. */
@Entity
@Table(name = "payments")
public class Payment {

    public enum Status { COMPLETED, FAILED }

    @Id
    private UUID id;

    @Column(name = "order_id", nullable = false, unique = true)
    private UUID orderId;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private String method;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(name = "transaction_ref")
    private String transactionRef;

    @Column(name = "failure_reason")
    private String failureReason;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected Payment() {
    }

    private Payment(UUID orderId, String userId, BigDecimal amount, String method) {
        this.id = UUID.randomUUID();
        this.orderId = orderId;
        this.userId = userId;
        this.amount = amount;
        this.method = method;
        this.createdAt = Instant.now();
    }

    public static Payment completed(UUID orderId, String userId, BigDecimal amount, String method, String transactionRef) {
        Payment payment = new Payment(orderId, userId, amount, method);
        payment.status = Status.COMPLETED;
        payment.transactionRef = transactionRef;
        return payment;
    }

    public static Payment failed(UUID orderId, String userId, BigDecimal amount, String method, String reason) {
        Payment payment = new Payment(orderId, userId, amount, method);
        payment.status = Status.FAILED;
        payment.failureReason = reason;
        return payment;
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrderId() {
        return orderId;
    }

    public String getUserId() {
        return userId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getMethod() {
        return method;
    }

    public Status getStatus() {
        return status;
    }

    public String getTransactionRef() {
        return transactionRef;
    }

    public String getFailureReason() {
        return failureReason;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
