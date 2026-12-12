package com.shopflow.common.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Le navigateur obtient ses jetons sur http://localhost:8180 (issuer public), mais en Docker les services
 * lisent les clés de Keycloak par le réseau interne : on sépare donc l'issuer attendu et l'URL des clés.
 */
@ConfigurationProperties(prefix = "shopflow.security")
public record ShopflowSecurityProperties(String issuer, String jwkSetUri) {

    public ShopflowSecurityProperties {
        if (issuer == null || issuer.isBlank()) {
            issuer = "http://localhost:8180/realms/shopflow";
        }
        if (jwkSetUri == null || jwkSetUri.isBlank()) {
            jwkSetUri = issuer + "/protocol/openid-connect/certs";
        }
    }
}
