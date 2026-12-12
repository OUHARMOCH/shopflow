package com.shopflow.product.web;

import java.util.UUID;

public record CategoryResponse(UUID id, String slug, String name, long productCount) {
}
