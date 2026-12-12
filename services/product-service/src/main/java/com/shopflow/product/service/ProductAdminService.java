package com.shopflow.product.service;

import com.shopflow.common.web.BusinessRuleException;
import com.shopflow.common.web.NotFoundException;
import com.shopflow.product.domain.Category;
import com.shopflow.product.domain.Product;
import com.shopflow.product.domain.ProductSpec;
import com.shopflow.product.repository.CategoryRepository;
import com.shopflow.product.repository.ProductRepository;
import com.shopflow.product.web.ProductRequest;
import com.shopflow.product.web.ProductResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Back-office du catalogue (réservé au rôle ADMIN). */
@Service
@Transactional
public class ProductAdminService {

    private final ProductRepository products;
    private final CategoryRepository categories;

    public ProductAdminService(ProductRepository products, CategoryRepository categories) {
        this.products = products;
        this.categories = categories;
    }

    public ProductResponse create(ProductRequest request) {
        if (products.existsBySku(request.sku())) {
            throw new BusinessRuleException("La référence " + request.sku() + " existe déjà.");
        }
        Category category = category(request.categorySlug());
        Product product = new Product(request.sku(), request.name(), category, request.price(), request.initialStock());
        apply(product, request, category);
        return ProductResponse.detailed(products.save(product));
    }

    public ProductResponse update(UUID id, ProductRequest request) {
        Product product = find(id);
        apply(product, request, category(request.categorySlug()));
        return ProductResponse.detailed(product);
    }

    public ProductResponse updateStock(UUID id, int available) {
        Product product = find(id);
        product.getInventory().restock(available);
        return ProductResponse.detailed(product);
    }

    private static void apply(Product product, ProductRequest request, Category category) {
        List<ProductSpec> specs = request.specs() == null ? List.of()
                : request.specs().stream().map(s -> new ProductSpec(s.label(), s.value())).toList();
        product.updateDetails(request.name(), request.description(), request.price(), request.oldPrice(),
                request.imageUrl(), category, request.featured(), request.active(), specs);
    }

    private Product find(UUID id) {
        return products.findWithDetailsById(id).orElseThrow(() -> new NotFoundException("Produit introuvable."));
    }

    private Category category(String slug) {
        return categories.findBySlug(slug).orElseThrow(() -> new BusinessRuleException("Catégorie inconnue : " + slug));
    }
}
