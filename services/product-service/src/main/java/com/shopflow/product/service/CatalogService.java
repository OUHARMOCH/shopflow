package com.shopflow.product.service;

import com.shopflow.common.web.NotFoundException;
import com.shopflow.common.web.PageResponse;
import com.shopflow.product.repository.CategoryRepository;
import com.shopflow.product.repository.ProductRepository;
import com.shopflow.product.repository.ProductSpecifications;
import com.shopflow.product.repository.ProductSpecifications.ProductSearch;
import com.shopflow.product.web.CategoryResponse;
import com.shopflow.product.web.ProductResponse;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CatalogService {

    /** Seuls ces champs peuvent servir au tri : un tri inconnu ne doit pas provoquer d'erreur SQL. */
    private static final Set<String> SORTABLE = Set.of("price", "rating", "createdAt", "name");
    private static final Sort RELEVANCE = Sort.by(Sort.Order.desc("featured"), Sort.Order.desc("rating"), Sort.Order.asc("name"));

    private final ProductRepository products;
    private final CategoryRepository categories;

    public CatalogService(ProductRepository products, CategoryRepository categories) {
        this.products = products;
        this.categories = categories;
    }

    public PageResponse<ProductResponse> search(ProductSearch search, Pageable pageable) {
        Pageable safe = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), safeSort(pageable.getSort()));
        // Caractéristiques incluses (chargées par lots via @BatchSize) : la page d'accueil en affiche un extrait.
        return PageResponse.of(products.findAll(ProductSpecifications.matching(search), safe), ProductResponse::detailed);
    }

    public ProductResponse get(UUID id) {
        return products.findWithDetailsById(id)
                .filter(p -> p.isActive())
                .map(ProductResponse::detailed)
                .orElseThrow(() -> new NotFoundException("Ce produit n'existe pas ou n'est plus vendu."));
    }

    public List<CategoryResponse> categories() {
        return categories.findAllWithProductCount();
    }

    static Sort safeSort(Sort requested) {
        List<Sort.Order> orders = requested.stream().filter(o -> SORTABLE.contains(o.getProperty())).toList();
        return orders.isEmpty() ? RELEVANCE : Sort.by(orders).and(Sort.by("name"));
    }
}
