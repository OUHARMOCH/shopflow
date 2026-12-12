package com.shopflow.order.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class OrderTest {

    private static final ShippingAddress AGADIR =
            new ShippingAddress("Mustapha Ouharmoch", "0611223344", "12, rue Al Massira", "Agadir", "80000");

    private Order order(ShippingMethod shipping, BigDecimal... prices) {
        List<Order.Line> lines = java.util.Arrays.stream(prices)
                .map(p -> new Order.Line(UUID.randomUUID(), "Article", p, 1))
                .toList();
        return Order.place("ORD-1042", "user-1", "client@shopflow.ma", lines, AGADIR, shipping, PaymentMethod.CARD);
    }

    @Test
    void calculeLesMontantsEtLivraisonOfferteDes500() {
        Order order = order(ShippingMethod.STANDARD, new BigDecimal("899"), new BigDecimal("329"));
        assertThat(order.getSubtotal()).isEqualByComparingTo("1228");
        assertThat(order.getShippingCost()).isEqualByComparingTo("0");
        assertThat(order.getTotalAmount()).isEqualByComparingTo("1228");
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(order.getHistory()).hasSize(1);
    }

    @Test
    void fraisDeLivraisonSousLeSeuilEtEnExpress() {
        assertThat(order(ShippingMethod.STANDARD, new BigDecimal("249")).getShippingCost()).isEqualByComparingTo("35");
        assertThat(order(ShippingMethod.EXPRESS, new BigDecimal("899")).getShippingCost()).isEqualByComparingTo("49");
    }

    @Test
    void sagaNominale_stockPuisPaiement() {
        Order order = order(ShippingMethod.STANDARD, new BigDecimal("899"));
        assertThat(order.transitionTo(OrderStatus.STOCK_RESERVED, null)).isTrue();
        assertThat(order.transitionTo(OrderStatus.CONFIRMED, null)).isTrue();
        assertThat(order.getHistory()).extracting(OrderStatusChange::getStatus)
                .containsExactly(OrderStatus.PENDING, OrderStatus.STOCK_RESERVED, OrderStatus.CONFIRMED);
    }

    @Test
    void unMessageRejoueNeChangeRien() {
        Order order = order(ShippingMethod.STANDARD, new BigDecimal("899"));
        order.transitionTo(OrderStatus.STOCK_RESERVED, null);
        assertThat(order.transitionTo(OrderStatus.STOCK_RESERVED, null)).isFalse();
        assertThat(order.getHistory()).hasSize(2);
    }

    @Test
    void annulationGardeLeMotif() {
        Order order = order(ShippingMethod.STANDARD, new BigDecimal("899"));
        order.transitionTo(OrderStatus.CANCELLED, "Paiement refusé");
        assertThat(order.getCancellationReason()).isEqualTo("Paiement refusé");
    }

    @Test
    void uneCommandeConfirmeeNePeutPlusEtreAnnulee() {
        Order order = order(ShippingMethod.STANDARD, new BigDecimal("899"));
        order.transitionTo(OrderStatus.STOCK_RESERVED, null);
        order.transitionTo(OrderStatus.CONFIRMED, null);
        assertThatThrownBy(() -> order.transitionTo(OrderStatus.CANCELLED, "trop tard"))
                .isInstanceOf(IllegalStateException.class);
    }
}
