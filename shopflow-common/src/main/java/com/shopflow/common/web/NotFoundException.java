package com.shopflow.common.web;

/** Ressource absente (ou qui n'appartient pas à l'utilisateur) : réponse 404. */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}
