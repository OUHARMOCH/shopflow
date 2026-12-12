package com.shopflow.common.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopflow.common.events.EventMapper;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.jackson.JacksonAutoConfiguration;
import org.springframework.context.annotation.Bean;

@AutoConfiguration(after = JacksonAutoConfiguration.class)
public class ShopflowCoreAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    EventMapper eventMapper(ObjectMapper objectMapper) {
        return new EventMapper(objectMapper);
    }
}
