-- Notification Service : journal des e-mails et idempotence

CREATE TABLE notifications (
    id         UUID PRIMARY KEY,
    user_id    VARCHAR(64)  NOT NULL,
    order_id   UUID         NOT NULL,
    type       VARCHAR(30)  NOT NULL,
    recipient  VARCHAR(255) NOT NULL,
    subject    VARCHAR(255) NOT NULL,
    status     VARCHAR(10)  NOT NULL,
    error      VARCHAR(1000),
    created_at TIMESTAMPTZ  NOT NULL
);
CREATE INDEX idx_notifications_order ON notifications (order_id);

CREATE TABLE processed_events (
    event_id     UUID PRIMARY KEY,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
