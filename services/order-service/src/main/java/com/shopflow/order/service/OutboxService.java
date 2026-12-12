package com.shopflow.order.service;

import com.shopflow.common.events.EventMapper;
import com.shopflow.common.events.SagaEvent;
import com.shopflow.order.domain.OutboxEvent;
import com.shopflow.order.repository.OutboxRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OutboxService {

    private final OutboxRepository outbox;
    private final EventMapper mapper;

    public OutboxService(OutboxRepository outbox, EventMapper mapper) {
        this.outbox = outbox;
        this.mapper = mapper;
    }

    /** Doit être appelé dans la transaction qui modifie la commande (MANDATORY le garantit). */
    @Transactional(propagation = Propagation.MANDATORY)
    public void enqueue(String topic, SagaEvent event) {
        outbox.save(new OutboxEvent(event.orderId(), topic, mapper.toJson(event)));
    }
}
