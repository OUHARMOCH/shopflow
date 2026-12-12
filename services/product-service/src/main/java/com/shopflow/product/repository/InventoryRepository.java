package com.shopflow.product.repository;

import com.shopflow.product.domain.Inventory;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryRepository extends JpaRepository<Inventory, UUID> {

    @EntityGraph(attributePaths = "product")
    List<Inventory> findByProductIdIn(Collection<UUID> productIds);
}
