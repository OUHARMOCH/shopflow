# ShopFlow · Frontend

Application web React 19 + TypeScript (Vite), TanStack Query, React Router et Keycloak.

## Démarrer en mode démo (sans backend)

```bash
npm install
npm run dev
```

Ouvrez http://localhost:5173. Le mode démo (`VITE_USE_MOCKS=true` dans `.env.development`) rejoue en mémoire
le comportement des microservices, y compris la saga de commande : stock réservé, puis paiement, puis confirmation.
Une commande de plus de 20 000 MAD payée par carte est refusée, pour montrer l'annulation automatique.

## Brancher le vrai backend

Dans `.env.development`, mettez `VITE_USE_MOCKS=false`. Les appels `/api/**` passent alors par l'API Gateway
(http://localhost:8080) et la connexion par Keycloak (http://localhost:8180, realm `shopflow`).

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification TypeScript puis build de production |
| `npm test` | Tests unitaires (Vitest) |

## Organisation

```
src/
├── api/           contrats d'API (types) et client HTTP réel
├── mocks/         API de démonstration (mêmes contrats)
├── auth/          AuthProvider (Keycloak ou démo) et garde de route
├── features/cart/ état du panier (reducer pur + tests)
├── components/    composants réutilisables (carte produit, tiroir panier, frise de suivi…)
├── pages/         une page par écran des maquettes, chargée à la demande
├── lib/           formatage, règles de prix, client HTTP
└── styles/        jetons de design + feuille de style
```

## Images des produits

Les 12 produits de démonstration ont chacun une illustration originale dans `public/images/products/`
(par exemple `casque-anc.svg`). Pour mettre de vraies photos, déposez-les dans ce dossier et changez
l'extension dans `src/mocks/data.ts` (ou le champ `imageUrl` côté Product Service). Si une image manque
ou ne charge pas, le site affiche automatiquement une tuile colorée de la catégorie.
