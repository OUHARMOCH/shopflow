package com.shopflow.payment.gateway;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class SimulatedPaymentGatewayTest {

    private final SimulatedPaymentGateway gateway = new SimulatedPaymentGateway(new PaymentProperties(new BigDecimal("20000")));

    @Test
    void carteAccepteeSousLePlafond() {
        PaymentGateway.Result result = gateway.charge(UUID.randomUUID(), new BigDecimal("2016"), "CARD");
        assertThat(result.approved()).isTrue();
        assertThat(result.transactionRef()).startsWith("TX-");
    }

    @Test
    void carteRefuseeAuDelaDuPlafond() {
        PaymentGateway.Result result = gateway.charge(UUID.randomUUID(), new BigDecimal("25470"), "CARD");
        assertThat(result.approved()).isFalse();
        assertThat(result.failureReason()).contains("refusé");
    }

    @Test
    void paiementALaLivraisonToujoursAccepte() {
        PaymentGateway.Result result = gateway.charge(UUID.randomUUID(), new BigDecimal("25470"), "CASH_ON_DELIVERY");
        assertThat(result.approved()).isTrue();
        assertThat(result.transactionRef()).startsWith("COD-");
    }
}
