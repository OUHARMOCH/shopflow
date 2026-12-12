package com.shopflow.payment.gateway;

import java.math.BigDecimal;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Au-delà de cardLimit, le paiement par carte simulé est refusé (pour montrer la compensation de la saga). */
@ConfigurationProperties(prefix = "shopflow.payment")
public record PaymentProperties(BigDecimal cardLimit) {

    public PaymentProperties {
        if (cardLimit == null) {
            cardLimit = new BigDecimal("20000");
        }
    }
}
