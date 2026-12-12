-- Product Service : catalogue, stock et réservations de la saga

CREATE TABLE categories (
    id   UUID PRIMARY KEY,
    slug VARCHAR(80)  NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL
);

CREATE TABLE products (
    id           UUID PRIMARY KEY,
    sku          VARCHAR(40)    NOT NULL UNIQUE,
    name         VARCHAR(200)   NOT NULL,
    description  TEXT,
    price        NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    old_price    NUMERIC(12, 2) CHECK (old_price IS NULL OR old_price > price),
    image_url    VARCHAR(500),
    category_id  UUID           NOT NULL REFERENCES categories (id),
    featured     BOOLEAN        NOT NULL DEFAULT FALSE,
    active       BOOLEAN        NOT NULL DEFAULT TRUE,
    rating       NUMERIC(2, 1)  NOT NULL DEFAULT 0,
    review_count INTEGER        NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ    NOT NULL DEFAULT now()
);
CREATE INDEX idx_products_category ON products (category_id) WHERE active;
CREATE INDEX idx_products_price ON products (price) WHERE active;

CREATE TABLE product_specs (
    product_id UUID         NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    position   INTEGER      NOT NULL,
    label      VARCHAR(80)  NOT NULL,
    value      VARCHAR(200) NOT NULL,
    PRIMARY KEY (product_id, position)
);

-- Stock séparé en disponible / réservé ; version = verrouillage optimiste (pas de survente)
CREATE TABLE inventory (
    product_id UUID PRIMARY KEY REFERENCES products (id) ON DELETE CASCADE,
    available  INTEGER NOT NULL CHECK (available >= 0),
    reserved   INTEGER NOT NULL DEFAULT 0 CHECK (reserved >= 0),
    version    BIGINT  NOT NULL DEFAULT 0
);

CREATE TABLE stock_reservations (
    id         UUID PRIMARY KEY,
    order_id   UUID        NOT NULL,
    product_id UUID        NOT NULL REFERENCES products (id),
    quantity   INTEGER     NOT NULL CHECK (quantity > 0),
    status     VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (order_id, product_id)
);
CREATE INDEX idx_reservations_order ON stock_reservations (order_id);

-- Idempotence des consommateurs Kafka
CREATE TABLE processed_events (
    event_id     UUID PRIMARY KEY,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
