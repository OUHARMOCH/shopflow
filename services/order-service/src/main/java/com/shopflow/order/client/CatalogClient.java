package com.shopflow.order.client;

import java.util.UUID;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/** Appel synchrone au Product Service (découvert via Eureka), protégé par un disjoncteur Resilience4j. */
@FeignClient(name = "product-service", fallbackFactory = CatalogClientFallback.class)
public interface CatalogClient {

    @GetMapping("/api/products/{id}")
    ProductSnapshot getProduct(@PathVariable("id") UUID id);
}
