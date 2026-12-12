package com.shopflow.common.web;

/** Règle métier non respectée (stock insuffisant, produit inactif…) : réponse 422. */
public class BusinessRuleException extends RuntimeException {

    public BusinessRuleException(String message) {
        super(message);
    }
}
