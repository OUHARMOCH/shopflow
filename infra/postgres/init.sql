-- Une base par microservice (database per service) + une pour Keycloak.
-- Exécuté une seule fois, au premier démarrage du conteneur PostgreSQL.
CREATE DATABASE product_db;
CREATE DATABASE order_db;
CREATE DATABASE payment_db;
CREATE DATABASE notification_db;
CREATE DATABASE user_db;
CREATE DATABASE keycloak_db;
