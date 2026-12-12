package com.shopflow.product.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;

class CatalogServiceTest {

    @Test
    void unTriInconnuRetombeSurLaPertinence() {
        Sort sort = CatalogService.safeSort(Sort.by("password"));
        assertThat(sort.getOrderFor("featured")).isNotNull();
        assertThat(sort.getOrderFor("password")).isNull();
    }

    @Test
    void unTriAutoriseEstConserve() {
        Sort sort = CatalogService.safeSort(Sort.by(Sort.Direction.ASC, "price"));
        assertThat(sort.getOrderFor("price")).isNotNull();
        assertThat(sort.getOrderFor("price").isAscending()).isTrue();
    }
}
