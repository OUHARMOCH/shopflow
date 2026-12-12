package com.shopflow.product.service;

import com.shopflow.common.events.EventIds;
import com.shopflow.common.events.OrderCancelledEvent;
import com.shopflow.common.events.OrderConfirmedEvent;
import com.shopflow.common.events.OrderCreatedEvent;
import com.shopflow.common.events.OrderLine;
import com.shopflow.common.events.StockRejectedEvent;
import com.shopflow.common.events.StockReservedEvent;
import com.shopflow.common.events.Topics;
import com.shopflow.common.idempotency.ProcessedEventStore;
import com.shopflow.common.kafka.EventPublisher;
import com.shopflow.product.domain.Inventory;
import com.shopflow.product.domain.StockReservation;
import com.shopflow.product.repository.InventoryRepository;
import com.shopflow.product.repository.StockReservationRepository;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.BiConsumer;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Étape « stock » de la saga. Chaque méthode est atomique : l'effet sur le stock, la trace de l'événement
 * traité et la publication du résultat réussissent ou échouent ensemble (sinon Kafka rejoue le message).
 */
@Service
public class InventoryService {

    private static final Logger log = LoggerFactory.getLogger(InventoryService.class);

    private final InventoryRepository inventories;
    private final StockReservationRepository reservations;
    private final ProcessedEventStore processedEvents;
    private final EventPublisher publisher;

    public InventoryService(InventoryRepository inventories, StockReservationRepository reservations,
                            ProcessedEventStore processedEvents, EventPublisher publisher) {
        this.inventories = inventories;
        this.reservations = reservations;
        this.processedEvents = processedEvents;
        this.publisher = publisher;
    }

    /** Réserve tout ou rien : si un seul article manque, aucune ligne n'est réservée. */
    @Transactional
    public void reserve(OrderCreatedEvent event) {
        if (!processedEvents.markProcessed(event.eventId())) {
            log.info("order.created déjà traité pour la commande {}", event.reference());
            return;
        }
        Map<UUID, Integer> requested = event.items().stream()
                .collect(Collectors.toMap(OrderLine::productId, OrderLine::quantity, Integer::sum, LinkedHashMap::new));
        Map<UUID, Inventory> stock = inventories.findByProductIdIn(requested.keySet()).stream()
                .collect(Collectors.toMap(Inventory::getProductId, Function.identity()));

        String shortage = firstShortage(requested, stock);
        if (shortage != null) {
            rejectWithoutReserving(event, shortage);
            return;
        }
        // Toutes les quantités sont disponibles : on réserve, sans risque de réservation partielle.
        requested.forEach((productId, quantity) -> stock.get(productId).reserve(quantity));

        requested.forEach((productId, quantity) -> reservations.save(new StockReservation(event.orderId(), productId, quantity)));
        // On écrit en base AVANT de publier : un conflit de version (@Version) éclate ici, pas après l'envoi Kafka.
        inventories.flush();
        publisher.publish(Topics.STOCK_RESERVED, new StockReservedEvent(
                EventIds.of(event.orderId(), Topics.STOCK_RESERVED), Instant.now(), event.orderId(),
                event.reference(), event.userId(), event.totalAmount(), event.paymentMethod()));
        log.info("Stock réservé pour la commande {}", event.reference());
    }

    /** Compensation : une commande annulée rend son stock réservé. */
    @Transactional
    public void release(OrderCancelledEvent event) {
        if (!processedEvents.markProcessed(event.eventId())) {
            return;
        }
        apply(event.orderId(), (inventory, reservation) -> {
            inventory.release(reservation.getQuantity());
            reservation.markReleased();
        });
        log.info("Stock libéré pour la commande {}", event.reference());
    }

    /** Commande confirmée : le stock réservé devient vendu. */
    @Transactional
    public void commit(OrderConfirmedEvent event) {
        if (!processedEvents.markProcessed(event.eventId())) {
            return;
        }
        apply(event.orderId(), (inventory, reservation) -> {
            inventory.commit(reservation.getQuantity());
            reservation.markCommitted();
        });
    }

    private void apply(UUID orderId, BiConsumer<Inventory, StockReservation> action) {
        List<StockReservation> pending = reservations.findByOrderIdAndStatus(orderId, StockReservation.Status.RESERVED);
        if (pending.isEmpty()) {
            return;
        }
        Map<UUID, Inventory> stock = inventories.findByProductIdIn(
                        pending.stream().map(StockReservation::getProductId).toList()).stream()
                .collect(Collectors.toMap(Inventory::getProductId, Function.identity()));
        pending.forEach(reservation -> action.accept(stock.get(reservation.getProductId()), reservation));
    }

    /** Vérifie toute la commande avant de toucher au stock. @return le motif du refus, ou null si tout est disponible. */
    private static String firstShortage(Map<UUID, Integer> requested, Map<UUID, Inventory> stock) {
        for (Map.Entry<UUID, Integer> line : requested.entrySet()) {
            Inventory inventory = stock.get(line.getKey());
            if (inventory == null) {
                return "Un des produits n'existe plus au catalogue.";
            }
            if (inventory.getAvailable() < line.getValue()) {
                return "Stock insuffisant pour « " + inventory.getProduct().getName() + " » : "
                        + inventory.getAvailable() + " disponible(s), " + line.getValue() + " demandé(s).";
            }
        }
        return null;
    }

    private void rejectWithoutReserving(OrderCreatedEvent event, String reason) {
        publisher.publish(Topics.STOCK_REJECTED, new StockRejectedEvent(
                EventIds.of(event.orderId(), Topics.STOCK_REJECTED), Instant.now(), event.orderId(), reason));
        log.info("Stock refusé pour la commande {} : {}", event.reference(), reason);
    }
}
