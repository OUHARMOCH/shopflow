package com.shopflow.product.repository;

import com.shopflow.product.domain.Product;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

/** Traduit les filtres du catalogue (recherche, catégorie, prix, stock, promo) en critères JPA. */
public final class ProductSpecifications {

    private ProductSpecifications() {
    }

    public static Specification<Product> matching(ProductSearch search) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));

            if (search.q() != null && !search.q().isBlank()) {
                String like = "%" + search.q().trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("sku")), like)));
            }
            if (search.category() != null && !search.category().isBlank()) {
                predicates.add(cb.equal(root.get("category").get("slug"), search.category()));
            }
            if (search.minPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), search.minPrice()));
            }
            if (search.maxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), search.maxPrice()));
            }
            if (search.inStock()) {
                predicates.add(cb.greaterThan(root.get("inventory").get("available"), 0));
            }
            if (search.promo()) {
                predicates.add(cb.isNotNull(root.get("oldPrice")));
            }
            if (search.featured()) {
                predicates.add(cb.isTrue(root.get("featured")));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }

    public record ProductSearch(String q, String category, BigDecimal minPrice, BigDecimal maxPrice,
                                boolean inStock, boolean promo, boolean featured) {
    }
}
