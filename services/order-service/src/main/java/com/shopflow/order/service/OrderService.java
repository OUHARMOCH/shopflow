package com.shopflow.order.service;

import com.shopflow.common.events.EventIds;
import com.shopflow.common.events.OrderCreatedEvent;
import com.shopflow.common.events.OrderLine;
import com.shopflow.common.events.Topics;
import com.shopflow.common.security.CurrentUser;
import com.shopflow.common.web.BusinessRuleException;
import com.shopflow.common.web.NotFoundException;
import com.shopflow.common.web.PageResponse;
import com.shopflow.order.client.CatalogClient;
import com.shopflow.order.client.ProductSnapshot;
import com.shopflow.order.domain.Order;
import com.shopflow.order.repository.OrderRepository;
import com.shopflow.order.web.CreateOrderRequest;
import com.shopflow.order.web.OrderResponse;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orders;
    private final CatalogClient catalog;
    private final OutboxService outbox;
    private final TransactionTemplate transaction;

    public OrderService(OrderRepository orders, CatalogClient catalog, OutboxService outbox,
                        PlatformTransactionManager transactionManager) {
        this.orders = orders;
        this.catalog = catalog;
        this.outbox = outbox;
        this.transaction = new TransactionTemplate(transactionManager);
    }

    /**
     * Étape 1 de la saga : la commande est enregistrée en PENDING avec les prix du catalogue,
     * et l'événement order.created part dans l'outbox, dans la même transaction.
     * Les appels au catalogue sont faits AVANT d'ouvrir la transaction : aucune connexion SQL n'attend le réseau.
     */
    public OrderResponse place(CurrentUser user, CreateOrderRequest request) {
        Map<UUID, Integer> quantities = request.items().stream().collect(Collectors.toMap(
                CreateOrderRequest.Item::productId, CreateOrderRequest.Item::quantity, Integer::sum, LinkedHashMap::new));

        List<Order.Line> lines = quantities.entrySet().stream().map(entry -> {
            ProductSnapshot product = catalog.getProduct(entry.getKey());
            if (product.isOutOfStock()) {
                throw new BusinessRuleException("« " + product.name() + " » est en rupture de stock.");
            }
            return new Order.Line(product.id(), product.name(), product.price(), entry.getValue());
        }).toList();

        return transaction.execute(status -> persist(user, request, lines));
    }

    private OrderResponse persist(CurrentUser user, CreateOrderRequest request, List<Order.Line> lines) {
        Order order = Order.place("ORD-" + orders.nextReferenceNumber(), user.id(), user.email(), lines,
                request.shippingAddress().toEntity(), request.shippingMethod(), request.paymentMethod());
        orders.save(order);

        outbox.enqueue(Topics.ORDER_CREATED, new OrderCreatedEvent(
                EventIds.of(order.getId(), Topics.ORDER_CREATED), Instant.now(), order.getId(), order.getReference(),
                order.getUserId(), order.getCustomerEmail(),
                order.getItems().stream().map(i -> new OrderLine(i.getProductId(), i.getQuantity(), i.getUnitPrice())).toList(),
                order.getTotalAmount(), order.getPaymentMethod().name()));

        log.info("Commande {} créée ({} article(s), {} MAD)", order.getReference(), lines.size(), order.getTotalAmount());
        return OrderResponse.from(order);
    }

    @Transactional(readOnly = true)
    public OrderResponse get(UUID id, CurrentUser user) {
        return orders.findWithItemsById(id)
                .filter(order -> user.admin() || order.isOwnedBy(user.id()))
                .map(OrderResponse::from)
                // 404 aussi pour la commande d'un autre client : on ne révèle pas qu'elle existe.
                .orElseThrow(() -> new NotFoundException("Cette commande n'existe pas."));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> listMine(CurrentUser user, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageResponse.of(orders.findByUserId(user.id(), pageable), OrderResponse::from);
    }
}
