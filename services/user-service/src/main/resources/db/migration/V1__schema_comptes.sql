-- User Service : profils (id = sub Keycloak) et carnet d'adresses

CREATE TABLE users (
    id         VARCHAR(64) PRIMARY KEY,
    email      VARCHAR(255) NOT NULL UNIQUE,
    first_name VARCHAR(60)  NOT NULL,
    last_name  VARCHAR(60)  NOT NULL,
    phone      VARCHAR(20),
    created_at TIMESTAMPTZ  NOT NULL,
    updated_at TIMESTAMPTZ  NOT NULL
);

CREATE TABLE addresses (
    id          UUID PRIMARY KEY,
    user_id     VARCHAR(64)  NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    label       VARCHAR(40)  NOT NULL,
    full_name   VARCHAR(120) NOT NULL,
    phone       VARCHAR(20)  NOT NULL,
    street      VARCHAR(200) NOT NULL,
    city        VARCHAR(80)  NOT NULL,
    postal_code VARCHAR(10)  NOT NULL,
    is_default  BOOLEAN      NOT NULL DEFAULT FALSE
);
CREATE INDEX idx_addresses_user ON addresses (user_id);
-- « Une seule adresse par défaut » est garanti par AddressBook (un index unique partiel bloquerait
-- le basculement, car Hibernate insère la nouvelle adresse avant de mettre à jour l'ancienne).
