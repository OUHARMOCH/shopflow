package com.shopflow.payment.gateway;

import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Prestataire simulé, déterministe pour les démonstrations :
 * paiement à la livraison toujours accepté, carte refusée au-delà du plafond configuré.
 */
@Component
public class SimulatedPaymentGateway implements PaymentGateway {

    private final PaymentProperties properties;

    public SimulatedPaymentGateway(PaymentProperties properties) {
        this.properties = properties;
    }

    @Override
    public Result charge(UUID orderId, BigDecimal amount, String method) {
        String suffix = orderId.toString().substring(0, 8).toUpperCase();
        if ("CASH_ON_DELIVERY".equals(method)) {
            return Result.approved("COD-" + suffix);
        }
        if (amount.compareTo(properties.cardLimit()) > 0) {
            return Result.declined("Paiement refusé par la banque (plafond de la carte dépassé). Le stock réservé a été libéré.");
        }
        return Result.approved("TX-" + suffix);
    }
}
