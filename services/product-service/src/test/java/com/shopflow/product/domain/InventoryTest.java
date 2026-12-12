package com.shopflow.product.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class InventoryTest {

    private final Category audio = new Category(java.util.UUID.randomUUID(), "audio", "Audio");

    private Inventory stockOf(int available) {
        return new Product("AUD-1", "Casque", audio, new BigDecimal("899"), available).getInventory();
    }

    @Test
    void reserverDeplaceLeStockDisponibleVersReserve() {
        Inventory inventory = stockOf(10);
        inventory.reserve(3);
        assertThat(inventory.getAvailable()).isEqualTo(7);
        assertThat(inventory.getReserved()).isEqualTo(3);
    }

    @Test
    void refuseDeReserverPlusQueLeStock() {
        Inventory inventory = stockOf(2);
        assertThatThrownBy(() -> inventory.reserve(3)).isInstanceOf(InsufficientStockException.class);
        assertThat(inventory.getAvailable()).isEqualTo(2);
    }

    @Test
    void liberationRendLeStock_compensationDeLaSaga() {
        Inventory inventory = stockOf(5);
        inventory.reserve(4);
        inventory.release(4);
        assertThat(inventory.getAvailable()).isEqualTo(5);
        assertThat(inventory.getReserved()).isZero();
    }

    @Test
    void validationConsommeLeStockReserve() {
        Inventory inventory = stockOf(5);
        inventory.reserve(2);
        inventory.commit(2);
        assertThat(inventory.getAvailable()).isEqualTo(3);
        assertThat(inventory.getReserved()).isZero();
    }

    @Test
    void statutDeStock() {
        assertThat(StockStatus.of(0)).isEqualTo(StockStatus.OUT_OF_STOCK);
        assertThat(StockStatus.of(3)).isEqualTo(StockStatus.LOW_STOCK);
        assertThat(StockStatus.of(24)).isEqualTo(StockStatus.IN_STOCK);
    }
}
