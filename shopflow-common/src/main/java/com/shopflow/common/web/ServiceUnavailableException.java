package com.shopflow.common.web;

/** Un service dont on dépend ne répond pas (circuit ouvert) : réponse 503. */
public class ServiceUnavailableException extends RuntimeException {

    public ServiceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
