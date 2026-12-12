package com.shopflow.common.config;

import com.shopflow.common.events.EventMapper;
import com.shopflow.common.kafka.EventPublisher;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.kafka.KafkaAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.CommonErrorHandler;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;

/**
 * Publication synchrone des événements et gestion des échecs de consommation :
 * 3 nouvelles tentatives espacées d'une seconde, puis envoi du message dans « <topic>-dlt ».
 * Un message illisible part directement en DLT, sans nouvel essai.
 */
@AutoConfiguration(after = {KafkaAutoConfiguration.class, ShopflowCoreAutoConfiguration.class})
@ConditionalOnClass(KafkaTemplate.class)
public class ShopflowKafkaAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    EventPublisher eventPublisher(KafkaTemplate<String, String> kafkaTemplate, EventMapper eventMapper) {
        return new EventPublisher(kafkaTemplate, eventMapper);
    }

    @Bean
    @ConditionalOnMissingBean(CommonErrorHandler.class)
    DefaultErrorHandler kafkaErrorHandler(KafkaTemplate<String, String> kafkaTemplate) {
        DefaultErrorHandler handler = new DefaultErrorHandler(
                new DeadLetterPublishingRecoverer(kafkaTemplate), new FixedBackOff(1_000L, 3));
        handler.addNotRetryableExceptions(IllegalArgumentException.class);
        return handler;
    }
}
