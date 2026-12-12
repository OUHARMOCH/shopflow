package com.shopflow.common.events;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class EventIdsTest {

    @Test
    void memeCommandeEtMemeTopicDonnentLeMemeIdentifiant() {
        UUID orderId = UUID.randomUUID();
        assertThat(EventIds.of(orderId, Topics.ORDER_CREATED)).isEqualTo(EventIds.of(orderId, Topics.ORDER_CREATED));
    }

    @Test
    void deuxTopicsDifferentsDonnentDesIdentifiantsDifferents() {
        UUID orderId = UUID.randomUUID();
        assertThat(EventIds.of(orderId, Topics.ORDER_CREATED)).isNotEqualTo(EventIds.of(orderId, Topics.ORDER_CONFIRMED));
    }
}
