package com.shopflow.product.web;

import com.shopflow.common.web.PageResponse;
import com.shopflow.product.repository.ProductSpecifications.ProductSearch;
import com.shopflow.product.service.CatalogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@Tag(name = "Catalogue", description = "Consultation publique des produits et catégories")
public class CatalogController {

    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/products")
    @Operation(summary = "Rechercher des produits (filtres, tri, pagination)")
    public PageResponse<ProductResponse> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "false") boolean inStock,
            @RequestParam(defaultValue = "false") boolean promo,
            @RequestParam(defaultValue = "false") boolean featured,
            @PageableDefault(size = 9) Pageable pageable) {
        return catalog.search(new ProductSearch(q, category, minPrice, maxPrice, inStock, promo, featured), pageable);
    }

    @GetMapping("/products/{id}")
    @Operation(summary = "Détail d'un produit")
    public ProductResponse get(@PathVariable UUID id) {
        return catalog.get(id);
    }

    @GetMapping("/categories")
    @Operation(summary = "Catégories avec le nombre de produits actifs")
    public List<CategoryResponse> categories() {
        return catalog.categories();
    }
}
