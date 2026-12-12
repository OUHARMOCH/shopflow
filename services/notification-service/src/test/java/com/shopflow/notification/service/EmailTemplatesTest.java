package com.shopflow.notification.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class EmailTemplatesTest {

    @Test
    void confirmationContientReferenceMontantEtLien() {
        UUID orderId = UUID.randomUUID();
        EmailTemplates.Email email = EmailTemplates.orderConfirmed("ORD-1042", new BigDecimal("2016.00"), orderId, "http://localhost:5173");
        assertThat(email.subject()).isEqualTo("Votre commande ORD-1042 est confirmée");
        assertThat(email.body()).contains("2 016 MAD").contains("/commandes/" + orderId);
    }

    @Test
    void annulationExpliqueLeMotif() {
        EmailTemplates.Email email = EmailTemplates.orderCancelled("ORD-1043", "Paiement refusé", "http://localhost:5173");
        assertThat(email.body()).contains("Motif : Paiement refusé").contains("Aucun montant");
    }
}
