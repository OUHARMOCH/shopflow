package com.shopflow.order.domain;

import java.math.BigDecimal;

/** Frais de livraison : mêmes règles que src/lib/pricing.ts côté frontend. */
public final class ShippingPolicy {

    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("500");
    static final BigDecimal STANDARD_FEE = new BigDecimal("35");
    static final BigDecimal EXPRESS_FEE = new BigDecimal("49");

    private ShippingPolicy() {
    }

    public static BigDecimal cost(BigDecimal subtotal, ShippingMethod method) {
        if (method == ShippingMethod.EXPRESS) {
            return EXPRESS_FEE;
        }
        return subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0 ? BigDecimal.ZERO : STANDARD_FEE;
    }
}
