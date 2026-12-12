package com.shopflow.notification.service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;
import java.util.UUID;

/** Contenu des e-mails transactionnels (texte brut, lisible partout). */
public final class EmailTemplates {

    public record Email(String subject, String body) {
    }

    private EmailTemplates() {
    }

    public static Email orderConfirmed(String reference, BigDecimal total, UUID orderId, String shopUrl) {
        String subject = "Votre commande " + reference + " est confirmée";
        String body = """
                Bonjour,

                Merci pour votre achat ! Votre commande %s d'un montant de %s a bien été confirmée.
                Elle est en cours de préparation et vous sera livrée sous 48 h ouvrées.

                Suivre votre commande : %s/commandes/%s

                À très bientôt,
                L'équipe ShopFlow
                """.formatted(reference, mad(total), shopUrl, orderId);
        return new Email(subject, body);
    }

    public static Email orderCancelled(String reference, String reason, String shopUrl) {
        String subject = "Votre commande " + reference + " a été annulée";
        String body = """
                Bonjour,

                Nous n'avons pas pu finaliser votre commande %s.
                Motif : %s

                Aucun montant n'a été prélevé. Vous pouvez repasser commande à tout moment : %s/panier

                L'équipe ShopFlow
                """.formatted(reference, reason == null ? "non précisé" : reason, shopUrl);
        return new Email(subject, body);
    }

    static String mad(BigDecimal amount) {
        NumberFormat format = NumberFormat.getIntegerInstance(Locale.FRANCE);
        return format.format(amount).replace(' ', ' ').replace(' ', ' ') + " MAD";
    }
}
