package com.shopflow.product.config;

import com.shopflow.common.events.Topics;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/** Topics produits par ce service : 3 partitions pour pouvoir lancer 3 instances en parallèle. */
@Configuration
public class KafkaTopicsConfig {

    @Bean
    NewTopic stockReservedTopic() {
        return TopicBuilder.name(Topics.STOCK_RESERVED).partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic stockRejectedTopic() {
        return TopicBuilder.name(Topics.STOCK_REJECTED).partitions(3).replicas(1).build();
    }
}
