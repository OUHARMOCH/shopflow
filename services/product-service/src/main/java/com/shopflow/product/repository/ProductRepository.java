package com.shopflow.product.repository;

import com.shopflow.product.domain.Product;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ProductRepository extends JpaRepository<Product, UUID>, JpaSpecificationExecutor<Product> {

    /** Catégorie et stock chargés dans la même requête : pas de N+1 sur la grille du catalogue. */
    @Override
    @EntityGraph(attributePaths = {"category", "inventory"})
    Page<Product> findAll(Specification<Product> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"category", "inventory", "specs"})
    Optional<Product> findWithDetailsById(UUID id);

    boolean existsBySku(String sku);
}
