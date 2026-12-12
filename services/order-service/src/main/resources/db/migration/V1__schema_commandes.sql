-- Order Service : commandes, historique des statuts, outbox et idempotence

CREATE SEQUENCE order_reference_seq START WITH 1042;

CREATE TABLE orders (
    id                  UUID PRIMARY KEY,
    reference           VARCHAR(20)    NOT NULL UNIQUE,
    user_id             VARCHAR(64)    NOT NULL,
    customer_email      VARCHAR(255),
    status              VARCHAR(20)    NOT NULL,
    subtotal            NUMERIC(12, 2) NOT NULL,
    shipping_cost       NUMERIC(12, 2) NOT NULL,
    total_amount        NUMERIC(12, 2) NOT NULL,
    ship_full_name      VARCHAR(120)   NOT NULL,
    ship_phone          VARCHAR(20)    NOT NULL,
    ship_street         VARCHAR(200)   NOT NULL,
    ship_city           VARCHAR(80)    NOT NULL,
    ship_postal_code    VARCHAR(10)    NOT NULL,
    shipping_method     VARCHAR(20)    NOT NULL,
    payment_method      VARCHAR(20)    NOT NULL,
    cancellation_reason VARCHAR(500),
    created_at          TIMESTAMPTZ    NOT NULL,
    updated_at          TIMESTAMPTZ    NOT NULL,
    version             BIGINT         NOT NULL DEFAULT 0
);
-- « Mes commandes » : filtre par client, tri par date
CREATE INDEX idx_orders_user ON orders (user_id, created_at DESC);

CREATE TABLE order_items (
    id           UUID PRIMARY KEY,
    order_id     UUID           NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id   UUID           NOT NULL,
    product_name VARCHAR(200)   NOT NULL,
    unit_price   NUMERIC(12, 2) NOT NULL,
    quantity     INTEGER        NOT NULL CHECK (quantity BETWEEN 1 AND 5)
);
CREATE INDEX idx_order_items_order ON order_items (order_id);

CREATE TABLE order_status_history (
    id         UUID PRIMARY KEY,
    order_id   UUID        NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    status     VARCHAR(20) NOT NULL,
    reason     VARCHAR(500),
    changed_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_status_history_order ON order_status_history (order_id);

-- Transactional Outbox
CREATE TABLE outbox_events (
    id           UUID PRIMARY KEY,
    aggregate_id UUID         NOT NULL,
    topic        VARCHAR(100) NOT NULL,
    payload      TEXT         NOT NULL,
    created_at   TIMESTAMPTZ  NOT NULL,
    published_at TIMESTAMPTZ
);
CREATE INDEX idx_outbox_pending ON outbox_events (created_at) WHERE published_at IS NULL;

CREATE TABLE processed_events (
    event_id     UUID PRIMARY KEY,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
