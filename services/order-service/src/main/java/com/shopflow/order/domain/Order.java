package com.shopflow.order.domain;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import org.hibernate.annotations.BatchSize;

/** Agrégat Commande : seules ses méthodes modifient son statut, ses montants et son historique. */
@Entity
@Table(name = "orders")
public class Order {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true)
    private String reference;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "customer_email")
    private String customerEmail;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("productName")
    @BatchSize(size = 50)
    private List<OrderItem> items = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("changedAt")
    @BatchSize(size = 50)
    private List<OrderStatusChange> history = new ArrayList<>();

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "shipping_cost", nullable = false, precision = 12, scale = 2)
    private BigDecimal shippingCost;

    @Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @Embedded
    private ShippingAddress shippingAddress;

    @Enumerated(EnumType.STRING)
    @Column(name = "shipping_method", nullable = false)
    private ShippingMethod shippingMethod;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false)
    private PaymentMethod paymentMethod;

    @Column(name = "cancellation_reason")
    private String cancellationReason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    private long version;

    protected Order() {
    }

    public record Line(UUID productId, String productName, BigDecimal unitPrice, int quantity) {
    }

    public static Order place(String reference, String userId, String customerEmail, List<Line> lines,
                              ShippingAddress address, ShippingMethod shippingMethod, PaymentMethod paymentMethod) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("Une commande contient au moins un article");
        }
        Order order = new Order();
        order.id = UUID.randomUUID();
        order.reference = reference;
        order.userId = userId;
        order.customerEmail = customerEmail;
        order.shippingAddress = address;
        order.shippingMethod = shippingMethod;
        order.paymentMethod = paymentMethod;
        lines.forEach(l -> order.items.add(new OrderItem(order, l.productId(), l.productName(), l.unitPrice(), l.quantity())));
        order.subtotal = order.items.stream().map(OrderItem::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        order.shippingCost = ShippingPolicy.cost(order.subtotal, shippingMethod);
        order.totalAmount = order.subtotal.add(order.shippingCost);
        order.createdAt = Instant.now();
        order.updatedAt = order.createdAt;
        order.status = OrderStatus.PENDING;
        order.history.add(new OrderStatusChange(order, OrderStatus.PENDING, null, order.createdAt));
        return order;
    }

    /**
     * Applique un changement de statut venu de la saga.
     * @return false si la commande est déjà dans ce statut (message rejoué), true si le statut a changé.
     */
    public boolean transitionTo(OrderStatus next, String reason) {
        if (status == next) {
            return false;
        }
        if (!status.canTransitionTo(next)) {
            throw new IllegalStateException("Transition interdite : " + status + " → " + next + " (commande " + reference + ")");
        }
        status = next;
        updatedAt = Instant.now();
        if (next == OrderStatus.CANCELLED) {
            cancellationReason = reason;
        }
        history.add(new OrderStatusChange(this, next, reason, updatedAt));
        return true;
    }

    public boolean isOwnedBy(String candidateUserId) {
        return userId.equals(candidateUserId);
    }

    public UUID getId() {
        return id;
    }

    public String getReference() {
        return reference;
    }

    public String getUserId() {
        return userId;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public List<OrderItem> getItems() {
        return Collections.unmodifiableList(items);
    }

    public List<OrderStatusChange> getHistory() {
        return Collections.unmodifiableList(history);
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public BigDecimal getShippingCost() {
        return shippingCost;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public ShippingAddress getShippingAddress() {
        return shippingAddress;
    }

    public ShippingMethod getShippingMethod() {
        return shippingMethod;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public String getCancellationReason() {
        return cancellationReason;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
