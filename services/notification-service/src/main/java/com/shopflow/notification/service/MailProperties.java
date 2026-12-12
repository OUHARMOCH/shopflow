package com.shopflow.notification.service;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "shopflow.mail")
public record MailProperties(String from, String shopUrl) {

    public MailProperties {
        if (from == null || from.isBlank()) {
            from = "ShopFlow <no-reply@shopflow.ma>";
        }
        if (shopUrl == null || shopUrl.isBlank()) {
            shopUrl = "http://localhost:5173";
        }
    }
}
