package com.shopflow.common.security;

import org.springframework.security.oauth2.jwt.Jwt;

/** Identité extraite du jeton Keycloak : le « sub » sert d'identifiant utilisateur dans tous les services. */
public record CurrentUser(String id, String email, String firstName, String lastName, boolean admin) {

    public static CurrentUser from(Jwt jwt) {
        return new CurrentUser(
                jwt.getSubject(),
                jwt.getClaimAsString("email"),
                orEmpty(jwt.getClaimAsString("given_name")),
                orEmpty(jwt.getClaimAsString("family_name")),
                KeycloakJwtAuthenticationConverter.realmRoles(jwt).contains("ADMIN"));
    }

    private static String orEmpty(String value) {
        return value == null ? "" : value;
    }
}
