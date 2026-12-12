package com.shopflow.common.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Sérialise les événements en JSON. Les messages Kafka circulent en texte brut :
 * aucun en-tête de type Java, donc aucun couplage entre les classes des services.
 */
public class EventMapper {

    private final ObjectMapper objectMapper;

    public EventMapper(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public String toJson(Object event) {
        try {
            return objectMapper.writeValueAsString(event);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Événement impossible à sérialiser : " + event, e);
        }
    }

    public <T> T fromJson(String payload, Class<T> type) {
        try {
            return objectMapper.readValue(payload, type);
        } catch (JsonProcessingException e) {
            // Message illisible : inutile de réessayer, il partira directement en DLT.
            throw new IllegalArgumentException("Message illisible pour " + type.getSimpleName(), e);
        }
    }
}
