package com.shopflow.order.web;

import com.shopflow.order.domain.Order;
import com.shopflow.order.domain.OrderStatus;
import com.shopflow.order.domain.PaymentMethod;
import com.shopflow.order.domain.ShippingMethod;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Même forme que le type Order du frontend (src/api/types.ts). */
public record OrderResponse(
        UUID id,
        String reference,
        OrderStatus status,
        List<Item> items,
        BigDecimal subtotal,
        BigDecimal shippingCost,
        BigDecimal totalAmount,
        ShippingAddressDto shippingAddress,
        ShippingMethod shippingMethod,
        PaymentMethod paymentMethod,
        String cancellationReason,
        Instant createdAt,
        List<StatusChange> history) {

    public record Item(UUID productId, String productName, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {
    }

    public record StatusChange(OrderStatus status, String reason, Instant changedAt) {
    }

    public static OrderResponse from(Order o) {
        return new OrderResponse(
                o.getId(), o.getReference(), o.getStatus(),
                o.getItems().stream()
                        .map(i -> new Item(i.getProductId(), i.getProductName(), i.getUnitPrice(), i.getQuantity(), i.lineTotal()))
                        .toList(),
                o.getSubtotal(), o.getShippingCost(), o.getTotalAmount(),
                ShippingAddressDto.from(o.getShippingAddress()), o.getShippingMethod(), o.getPaymentMethod(),
                o.getCancellationReason(), o.getCreatedAt(),
                o.getHistory().stream().map(h -> new StatusChange(h.getStatus(), h.getReason(), h.getChangedAt())).toList());
    }
}
