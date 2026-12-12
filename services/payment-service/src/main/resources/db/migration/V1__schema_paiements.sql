-- Payment Service : un paiement par commande au maximum

CREATE TABLE payments (
    id             UUID PRIMARY KEY,
    order_id       UUID           NOT NULL UNIQUE,
    user_id        VARCHAR(64)    NOT NULL,
    amount         NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    method         VARCHAR(20)    NOT NULL,
    status         VARCHAR(20)    NOT NULL,
    transaction_ref VARCHAR(40),
    failure_reason VARCHAR(500),
    created_at     TIMESTAMPTZ    NOT NULL
);
CREATE INDEX idx_payments_user ON payments (user_id);
