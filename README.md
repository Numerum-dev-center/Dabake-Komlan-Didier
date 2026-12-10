# NDC — API de gestion des produits, stocks et commandes

Projet backend réalisé avec Node.js, Express et MongoDB/Mongoose. Il reprend les notions du support Numerum Dev Center : serveur HTTP, routes CRUD, middlewares, contrôleurs, services de données, validation, authentification, persistance, filtrage/pagination, tests et Docker.

> Le support indique aussi une « API ToDo initiale » pour le mini-projet du jour 05. Elle est incluse séparément sur `/api/todos` avec un stockage en mémoire, tandis que le fil rouge principal du cours est l'API de gestion des commandes et stocks.

## Fonctionnalités

- Authentification : inscription et connexion avec mot de passe haché et JWT.
- Produits : création, lecture, modification, désactivation logique.
- Catalogue : recherche par nom/SKU, filtre par prix, pagination et projection des champs.
- Commandes : création avec contrôle du stock, calcul du total et décrément du stock.
- Autorisations : routes d'administration réservées au rôle `admin`; accès limité aux commandes personnelles.
- Validation Zod, erreurs HTTP centralisées, Helmet, CORS configurable et limitation de débit.
- Mini-API ToDo initiale en mémoire.
- Tests d'intégration avec Supertest et MongoDB Memory Server.

## Prérequis

- Node.js 20 ou supérieur
- npm
- MongoDB local, ou Docker

## Installation

```bash
npm install
cp .env.example .env
```

Modifiez `.env` et renseignez un `JWT_SECRET` aléatoire long (au moins 32 caractères) ainsi que `MONGO_URI`.

## Démarrage

```bash
npm run dev
```

L'API écoute par défaut sur `http://localhost:3000`. Vérification : `GET /health`.

## Tests

Les tests utilisent une base MongoDB temporaire et ne nécessitent pas de serveur MongoDB local :

```bash
npm test
```

## Routes principales

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/health` | public | Santé du service |
| POST | `/api/auth/register` | public | Créer un compte |
| POST | `/api/auth/login` | public | Obtenir un JWT |
| GET | `/api/products` | public | Catalogue, recherche et pagination |
| GET | `/api/products/:id` | public | Détail d'un produit |
| POST | `/api/products` | admin | Ajouter un produit |
| PATCH | `/api/products/:id` | admin | Modifier un produit |
| DELETE | `/api/products/:id` | admin | Désactiver un produit |
| POST | `/api/orders` | connecté | Créer une commande |
| GET | `/api/orders` | admin | Lister les commandes |
| GET | `/api/orders/:id` | propriétaire/admin | Consulter une commande |
| GET | `/api/todos` | public | Lister les tâches |
| POST | `/api/todos` | public | Ajouter une tâche |
| PATCH | `/api/todos/:id` | public | Modifier une tâche |
| DELETE | `/api/todos/:id` | public | Supprimer une tâche |

## Exemples rapides

Inscription :

```http
POST /api/auth/register
Content-Type: application/json

{"name":"Admin Demo","email":"admin@example.com","password":"Password123!"}
```

Connexion :

```http
POST /api/auth/login
Content-Type: application/json

{"email":"admin@example.com","password":"Password123!"}
```

Copiez le champ `token` renvoyé et utilisez `Authorization: Bearer <token>`.

### Promouvoir un compte en administrateur (développement)

L'inscription publique crée volontairement un compte `user`, jamais un administrateur. Après avoir créé le compte voulu, attribuez le rôle admin depuis un accès MongoDB protégé :

```javascript
use ndc
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

Ne rendez pas cette opération disponible comme route publique.

Créer un produit (compte admin requis) :

```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{"name":"Clavier mécanique","sku":"CLAV-001","description":"Clavier USB","price":25000,"stock":12}
```

Rechercher et paginer :

```http
GET /api/products?search=clavier&page=1&limit=10&minPrice=10000&maxPrice=50000
```

Créer une commande (compte connecté requis) :

```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{"customerName":"Amina Doe","customerEmail":"amina@example.com","items":[{"productId":"ID_DU_PRODUIT","quantity":2}]}
```

## Codes HTTP utiles

- `200` : lecture ou mise à jour réussie
- `201` : création réussie
- `204` : suppression logique réussie
- `400` : données invalides
- `401` : authentification absente ou invalide
- `403` : rôle ou accès insuffisant
- `404` : ressource ou route absente
- `409` : conflit métier (e-mail déjà utilisé ou stock insuffisant)
- `500` : erreur interne, sans divulgation de pile au client

## Docker

Pour lancer MongoDB et l'API ensemble :

```bash
cp .env.example .env
# Définir JWT_SECRET dans .env
docker compose up --build
```

## Structure

```text
NDC/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   └── server.js
├── tests/
├── .env.example
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## Limites connues et pistes d'amélioration

- Le module ToDo est volontairement en mémoire, conformément à l'API ToDo initiale du support : ses tâches disparaissent au redémarrage.
- La création de commande décrémente le stock, mais une transaction MongoDB et une stratégie de réservation atomique sont recommandées en production pour garantir l'atomicité en cas de concurrence ou d'échec intermédiaire.
- Le premier compte créé reçoit le rôle `user`. Pour un environnement réel, prévoir une procédure d'administration sûre pour créer le premier administrateur.
- Les tests fournis sont des tests d'intégration ; exécuter `npm install` puis `npm test` dans un environnement compatible avec MongoDB Memory Server pour vérifier localement l'ensemble.
