package com.shopflow.notification.service;

import com.shopflow.common.events.OrderCancelledEvent;
import com.shopflow.common.events.OrderConfirmedEvent;
import com.shopflow.common.idempotency.ProcessedEventStore;
import com.shopflow.notification.domain.Notification;
import com.shopflow.notification.repository.NotificationRepository;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Dernière étape de la saga : prévenir le client par e-mail, une seule fois par événement. */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final JavaMailSender mailSender;
    private final NotificationRepository notifications;
    private final ProcessedEventStore processedEvents;
    private final MailProperties properties;

    public NotificationService(JavaMailSender mailSender, NotificationRepository notifications,
                               ProcessedEventStore processedEvents, MailProperties properties) {
        this.mailSender = mailSender;
        this.notifications = notifications;
        this.processedEvents = processedEvents;
        this.properties = properties;
    }

    @Transactional
    public void onOrderConfirmed(OrderConfirmedEvent event) {
        if (processedEvents.markProcessed(event.eventId())) {
            send(event.userId(), event.orderId(), event.customerEmail(), Notification.Type.ORDER_CONFIRMED,
                    EmailTemplates.orderConfirmed(event.reference(), event.totalAmount(), event.orderId(), properties.shopUrl()));
        }
    }

    @Transactional
    public void onOrderCancelled(OrderCancelledEvent event) {
        if (processedEvents.markProcessed(event.eventId())) {
            send(event.userId(), event.orderId(), event.customerEmail(), Notification.Type.ORDER_CANCELLED,
                    EmailTemplates.orderCancelled(event.reference(), event.reason(), properties.shopUrl()));
        }
    }

    private void send(String userId, UUID orderId, String recipient, Notification.Type type, EmailTemplates.Email email) {
        if (recipient == null || recipient.isBlank()) {
            log.warn("Pas d'adresse e-mail pour la commande {}, notification ignorée", orderId);
            return;
        }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(properties.from());
        message.setTo(recipient);
        message.setSubject(email.subject());
        message.setText(email.body());
        try {
            mailSender.send(message);
            notifications.save(new Notification(userId, orderId, type, recipient, email.subject(), Notification.Status.SENT, null));
            log.info("E-mail « {} » envoyé à {}", email.subject(), recipient);
        } catch (MailException e) {
            // Un serveur SMTP indisponible ne doit pas bloquer la saga : l'échec est tracé pour être renvoyé plus tard.
            notifications.save(new Notification(userId, orderId, type, recipient, email.subject(), Notification.Status.FAILED, e.getMessage()));
            log.error("Échec d'envoi de l'e-mail pour la commande {}", orderId, e);
        }
    }
}
