package com.shopflow.product.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.util.UUID;

/**
 * Stock d'un produit, séparé en « disponible » et « réservé » pour la saga.
 * Le verrouillage optimiste (@Version) empêche la survente quand deux commandes visent le dernier article.
 */
@Entity
@Table(name = "inventory")
public class Inventory {

    @Id
    @Column(name = "product_id")
    private UUID productId;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false)
    private int available;

    @Column(nullable = false)
    private int reserved;

    @Version
    private long version;

    protected Inventory() {
    }

    public Inventory(Product product, int available) {
        if (available < 0) {
            throw new IllegalArgumentException("Le stock initial ne peut pas être négatif");
        }
        this.product = product;
        this.available = available;
    }

    /** Bloque des articles pour une commande en attente de paiement. */
    public void reserve(int quantity) {
        requirePositive(quantity);
        if (quantity > available) {
            throw new InsufficientStockException(
                    "Stock insuffisant pour « " + product.getName() + " » : " + available + " disponible(s), " + quantity + " demandé(s).");
        }
        available -= quantity;
        reserved += quantity;
    }

    /** Compensation : la commande est annulée, les articles redeviennent disponibles. */
    public void release(int quantity) {
        requirePositive(quantity);
        int released = Math.min(quantity, reserved);
        reserved -= released;
        available += released;
    }

    /** La commande est confirmée : les articles réservés sont définitivement vendus. */
    public void commit(int quantity) {
        requirePositive(quantity);
        reserved -= Math.min(quantity, reserved);
    }

    public void restock(int newAvailable) {
        if (newAvailable < 0) {
            throw new IllegalArgumentException("Le stock ne peut pas être négatif");
        }
        this.available = newAvailable;
    }

    private static void requirePositive(int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("La quantité doit être positive");
        }
    }

    public UUID getProductId() {
        return productId;
    }

    public Product getProduct() {
        return product;
    }

    public int getAvailable() {
        return available;
    }

    public int getReserved() {
        return reserved;
    }

    public StockStatus getStatus() {
        return StockStatus.of(available);
    }
}
