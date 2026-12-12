package com.shopflow.common.events;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

/**
 * Identifiants d'événements déterministes : le même fait (commande X, topic Y) produit toujours le même eventId.
 * Si un service rejoue un envoi après un incident, les consommateurs reconnaissent le doublon et l'ignorent.
 */
public final class EventIds {

    private EventIds() {
    }

    public static UUID of(UUID orderId, String topic) {
        return UUID.nameUUIDFromBytes((orderId + ":" + topic).getBytes(StandardCharsets.UTF_8));
    }
}
