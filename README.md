# ShopFlow · plateforme e-commerce en microservices

Projet de fin d'études, Master Ingénierie Logicielle, Université Ibn Zohr (Agadir).

ShopFlow est une boutique en ligne de high-tech construite en **microservices Spring Cloud**. Les services communiquent par **événements Kafka** (saga par chorégraphie avec compensation). La sécurité repose sur **Keycloak**, l'observabilité sur **Prometheus, Grafana et Zipkin**. Le projet se déploie avec **Docker Compose** ou **Kubernetes**, via un pipeline **Jenkins**.

## Architecture

```mermaid
flowchart LR
    UI[Frontend React] --> GW[API Gateway]
    GW --> KC[(Keycloak)]
    GW --> US[User Service]
    GW --> PS[Product Service]
    GW --> OS[Order Service]
    GW --> PAY[Payment Service]
    OS -- Feign + Resilience4j --> PS
    OS <-- événements --> K{{Kafka}}
    PS <-- événements --> K
    PAY <-- événements --> K
    NS[Notification Service] <-- événements --> K
    NS --> MAIL[(SMTP / Mailhog)]
    subgraph Socle
      CFG[Config Server]
      EUR[Eureka]
    end
```

Chaque service possède **sa propre base PostgreSQL** (product_db, order_db, payment_db, notification_db, user_db).

| Module | Port | Rôle |
|---|---|---|
| `infrastructure/config-server` | 8888 | Configuration partagée (Spring Cloud Config, mode natif) |
| `infrastructure/discovery-server` | 8761 | Annuaire des services (Eureka) |
| `infrastructure/api-gateway` | 8080 | Point d'entrée unique : routage, JWT, CORS, disjoncteurs |
| `services/user-service` | 8081 | Profil client et carnet d'adresses |
| `services/product-service` | 8082 | Catalogue, stock, réservations |
| `services/order-service` | 8083 | Commandes, saga, Transactional Outbox |
| `services/payment-service` | 8084 | Paiement (prestataire simulé) |
| `services/notification-service` | 8085 | E-mails transactionnels |
| `shopflow-common` | | Événements, erreurs RFC 7807, sécurité Keycloak, DLT Kafka, idempotence |
| `frontend` | 5173 / 3000 | Application web React 19 + TypeScript |

## La saga de commande

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Order
    participant P as Product
    participant Pay as Payment
    participant N as Notification
    C->>O: POST /api/orders
    O->>O: commande PENDING + outbox (même transaction)
    O-->>P: order.created
    alt stock suffisant
        P-->>O: stock.reserved
        P-->>Pay: stock.reserved
        alt paiement accepté
            Pay-->>O: payment.completed
            O-->>P: order.confirmed (stock vendu)
            O-->>N: order.confirmed (e-mail)
        else paiement refusé
            Pay-->>O: payment.failed
            O-->>P: order.cancelled (compensation : stock libéré)
            O-->>N: order.cancelled (e-mail)
        end
    else stock insuffisant
        P-->>O: stock.rejected
        O-->>N: order.cancelled
    end
```

**Garanties mises en œuvre :**
- **Transactional Outbox** (Order Service) : la commande et son événement sont écrits dans la même transaction, puis relayés vers Kafka (`FOR UPDATE SKIP LOCKED`, multi-instances).
- **Idempotence** : identifiants d'événements déterministes et table `processed_events` dans chaque consommateur. Un message rejoué n'a aucun effet.
- **Pas de survente** : stock séparé en disponible et réservé, avec verrouillage optimiste (`@Version`). Tout est vérifié avant de réserver.
- **Dead Letter Topics** : 3 nouvelles tentatives, puis le message part dans `<topic>-dlt`.
- **Résilience** : disjoncteurs Resilience4j sur la Gateway et sur l'appel Order → Product.

## Démarrer

### 1. Le site seul, en mode démo (aucun backend requis)

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Sous Windows, vous pouvez aussi double-cliquer sur `lancer-frontend.cmd`.

### 2. Toute la plateforme avec Docker

```bash
docker compose up -d --build
```

| URL | Service |
|---|---|
| http://localhost:3000 | Site web (branché sur le vrai backend) |
| http://localhost:8080 | API Gateway |
| http://localhost:8761 | Eureka |
| http://localhost:8180 | Keycloak (admin / admin) |
| http://localhost:8025 | Mailhog (e-mails reçus) |
| http://localhost:8090 | Kafka UI (topics et messages) |
| http://localhost:9411 | Zipkin (traces distribuées) |
| http://localhost:3001 | Grafana (admin / admin), tableau « ShopFlow · vue d'ensemble » |
| http://localhost:808x/swagger-ui.html | Documentation OpenAPI de chaque service |

**Comptes de démonstration** (realm `shopflow`) : `client@shopflow.ma` / `Client123!` et `admin@shopflow.ma` / `Admin123!`.

### 3. Développer un service depuis l'IDE

```bash
docker compose up -d postgres kafka keycloak mailhog zipkin
mvn -pl infrastructure/config-server spring-boot:run
mvn -pl infrastructure/discovery-server spring-boot:run
mvn -pl services/product-service -am spring-boot:run
```

Puis, dans `frontend/.env.development`, mettez `VITE_USE_MOCKS=false`.

## Tester la compensation

Payez **par carte** une commande de plus de **20 000 MAD**, par exemple 3 ordinateurs portables. Le prestataire simulé refuse le paiement. La commande passe à « Annulée », le stock réservé est libéré et un e-mail d'annulation arrive dans Mailhog. Vous pouvez suivre chaque événement dans Kafka UI et la trace complète dans Zipkin.

## Tests

```bash
mvn verify                       # tests unitaires backend
cd frontend && npm test          # tests du panier (Vitest)
```

## CI/CD et Kubernetes

- `.github/workflows/ci.yml` : build et tests à chaque push.
- `Jenkinsfile` : tests, puis images Docker (seulement les modules modifiés), puis `kubectl apply -k k8s`.
- `k8s/` : Deployments avec sondes de santé, HPA (Order Service plafonné à 3 répliques, soit le nombre de partitions Kafka), Ingress `shopflow.local`, PostgreSQL et Kafka en StatefulSet.

## Stack

Java 21 · Spring Boot 3.3 · Spring Cloud 2023 (Gateway, Eureka, Config, OpenFeign) · Spring Kafka · Spring Data JPA · Flyway · PostgreSQL 16 · Keycloak 25 · Resilience4j · Micrometer, Prometheus, Grafana, Zipkin · React 19, TypeScript, Vite, TanStack Query · Docker · Kubernetes · Jenkins
