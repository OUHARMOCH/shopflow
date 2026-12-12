package com.shopflow.order.repository;

import com.shopflow.order.domain.Order;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    @EntityGraph(attributePaths = "items")
    Optional<Order> findWithItemsById(UUID id);

    /** Pas de fetch join ici (pagination) : les lignes sont chargées par lots grâce à @BatchSize. */
    Page<Order> findByUserId(String userId, Pageable pageable);

    /** Référence lisible et unique (ORD-1042, ORD-1043…) tirée d'une séquence PostgreSQL. */
    @Query(value = "SELECT nextval('order_reference_seq')", nativeQuery = true)
    long nextReferenceNumber();
}
