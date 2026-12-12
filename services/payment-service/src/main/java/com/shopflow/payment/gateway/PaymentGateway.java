package com.shopflow.payment.gateway;

import java.math.BigDecimal;
import java.util.UUID;

/** Prestataire de paiement. En démo : SimulatedPaymentGateway ; en production : Stripe, CMI… */
public interface PaymentGateway {

    Result charge(UUID orderId, BigDecimal amount, String method);

    record Result(boolean approved, String transactionRef, String failureReason) {

        public static Result approved(String transactionRef) {
            return new Result(true, transactionRef, null);
        }

        public static Result declined(String reason) {
            return new Result(false, null, reason);
        }
    }
}
