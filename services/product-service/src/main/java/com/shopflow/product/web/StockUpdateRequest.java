package com.shopflow.product.web;

import jakarta.validation.constraints.Min;

public record StockUpdateRequest(@Min(0) int available) {
}
