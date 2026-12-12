package com.shopflow.notification.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Journal des e-mails envoyés (ou en échec), consultable pour le support. */
@Entity
@Table(name = "notifications")
public class Notification {

    public enum Type { ORDER_CONFIRMED, ORDER_CANCELLED }

    public enum Status { SENT, FAILED }

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "order_id", nullable = false)
    private UUID orderId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Type type;

    @Column(nullable = false)
    private String recipient;

    @Column(nullable = false)
    private String subject;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    private String error;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected Notification() {
    }

    public Notification(String userId, UUID orderId, Type type, String recipient, String subject, Status status, String error) {
        this.id = UUID.randomUUID();
        this.userId = userId;
        this.orderId = orderId;
        this.type = type;
        this.recipient = recipient;
        this.subject = subject;
        this.status = status;
        this.error = error;
        this.createdAt = Instant.now();
    }

    public Status getStatus() {
        return status;
    }
}
