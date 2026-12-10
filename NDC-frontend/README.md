# NDC — Frontend

Interface React + Vite branchée sur le backend Express NDC. Elle consomme toutes les routes décrites dans le README backend :

- `GET /health`
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/products`, `GET /api/products/:id` (détail par ID accessible via la fiche API; la liste permet aussi le catalogue), `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id`
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`
- `GET /api/todos`, `POST /api/todos`, `PATCH /api/todos/:id`, `DELETE /api/todos/:id`

## Lancement

1. Démarrer le backend dans son dossier : `npm install`, puis `npm run dev`.
2. Vérifier que le backend écoute sur `http://localhost:3000`.
3. Dans ce dossier frontend : `npm install`.
4. Copier `.env.example` vers `.env` si l'API n'est pas à `http://localhost:3000`, puis adapter `VITE_API_URL`.
5. Lancer `npm run dev` et ouvrir l'adresse Vite affichée (par défaut `http://localhost:5173`).

Le backend doit autoriser l'origine frontend. Dans son `.env`, définir `CORS_ORIGIN=http://localhost:5173`, puis redémarrer l'API.

## Authentification et rôles

Le token JWT est conservé dans `localStorage` et envoyé en `Authorization: Bearer ...` pour les routes protégées. Le rôle est fourni par la réponse de connexion. L'inscription publique crée un utilisateur `user`; pour tester les actions admin en développement, modifier son rôle directement dans MongoDB, puis se déconnecter/reconnecter afin de rafraîchir le profil.

Les tâches ToDo sont stockées en mémoire par le backend et disparaissent lorsque celui-ci redémarre.
