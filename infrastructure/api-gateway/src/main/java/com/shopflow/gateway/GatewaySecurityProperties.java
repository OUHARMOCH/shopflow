package com.shopflow.gateway;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "shopflow.security")
public record GatewaySecurityProperties(String issuer, String jwkSetUri, List<String> allowedOrigins) {

    public GatewaySecurityProperties {
        if (issuer == null || issuer.isBlank()) {
            issuer = "http://localhost:8180/realms/shopflow";
        }
        if (jwkSetUri == null || jwkSetUri.isBlank()) {
            jwkSetUri = issuer + "/protocol/openid-connect/certs";
        }
        if (allowedOrigins == null || allowedOrigins.isEmpty()) {
            allowedOrigins = List.of("http://localhost:5173", "http://localhost:3000");
        }
    }
}
