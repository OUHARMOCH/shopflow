package com.shopflow.product.domain;

public enum StockStatus {
    IN_STOCK,
    LOW_STOCK,
    OUT_OF_STOCK;

    static final int LOW_STOCK_THRESHOLD = 5;

    public static StockStatus of(int available) {
        if (available <= 0) {
            return OUT_OF_STOCK;
        }
        return available <= LOW_STOCK_THRESHOLD ? LOW_STOCK : IN_STOCK;
    }
}
