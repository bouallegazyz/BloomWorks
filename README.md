# Bloomworks

Plateforme de présentation de projets urbains et immobiliers — vitrine publique élégante + espace de gestion professionnel (admin & designers).

Stack : **React 19 (Vite, JS)** côté client, **Node 22 / Express / MongoDB (Mongoose)** côté serveur, storage local ou S3/Cloudinary, cartographie OpenStreetMap ou Mapbox.

## Structure

```
client/                 interface (Vite + React, code splitting par page)
server/
  scripts/seed.js       jeu de données de démonstration
  src/
    config/             env (validation au boot), connexion Mongo
    controllers/        logique métier
    middleware/         auth, rôles, upload, rate-limit, logs, erreurs
    models/             schémas Mongoose (Project, Design, Model3D, Gallery,
                        Interior, VirtualTour, Technology, Amenity,
                        Document, Comment, User, Location, Annotation)
    routes/             API REST + robots.txt / sitemap.xml
    services/           auth (jwt), storage, cartes
    storage/            LocalStorageProvider, S3Provider, CloudinaryProvider
    types/              enums partagés
    utils/              logger structuré, erreurs, slug, redaction
    validators/         schémas Zod validés à l'entrée
  test/                 suite d'intégration + tests unitaires (node:test)
```

## Démarrage rapide

Prérequis : **Node ≥ 22**, MongoDB (local, Atlas, ou via Docker ci-dessous).

```bash
# 1) dépendances (workspace npm à la racine)
npm install

# 2) configuration serveur
cp .env.example server/.env
# puis renseigner au minimum JWT_SECRET :
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 3) données de démonstration + comptes
npm run seed

# 4) API + client en parallèle
npm run dev        # API :4000 · client :5173
```

### Tout-en-un avec Docker

Aucune installation de MongoDB requise :

```bash
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))") \
  docker compose up --build
```

### Comptes de démonstration (seed)

| Rôle     | Email                 | Mot de passe |
| -------- | --------------------- | ------------ |
| admin    | admin@bloomworks.test | admin1234    |
| designer | lina@bloomworks.test  | design1234   |
| designer | yanis@bloomworks.test | design1234   |

> Ces mots de passe sont réservés à la démonstration locale. Ils sont plus courts
> que le minimum de 12 caractères imposé à la création de compte : le seed écrit
> directement en base et ne passe pas par les validateurs HTTP.

Front : `http://localhost:5173/connexion` · Admin : `http://localhost:5173/admin` (ajouté au menu une fois connecté).

## Configuration

Toutes les variables sont décrites dans [`.env.example`](.env.example). Les principales :

| Variable           | Rôle                            | Défaut                                 |
| ------------------ | ------------------------------- | -------------------------------------- |
| `PORT`             | Port de l'API                   | `4000`                                 |
| `MONGODB_URI`      | URI MongoDB                     | `mongodb://127.0.0.1:27017/bloomworks` |
| `JWT_SECRET`       | Secret des tokens (32 car. min) | vide — **bloque le boot en production** |
| `CLIENT_URL`       | Origin(s) CORS autorisées       | `http://localhost:5173`                |
| `STORAGE_PROVIDER` | `local`, `s3` ou `cloudinary`   | `local`                                |
| `PUBLIC_BASE_URL`  | Domaine public (robots/sitemap) | dérivé de `CLIENT_URL`                 |
| `MAP_PROVIDER`     | `openstreetmap` ou `mapbox`     | `openstreetmap`                        |
| `LOG_LEVEL`        | `debug`…`silent`                | `debug` (dev) · `info` (prod)          |

La configuration est validée au démarrage : un provider inconnu, des identifiants
S3 manquants ou une liste d'origines CORS vide interrompent le boot avec un
message explicite, plutôt que de laisser tourner une instance non sûre.

Côté client, `VITE_API_URL` permet de pointer l'API si elle n'est pas servie en proxy (voir `client/vite.config.js`).

## Commandes

```bash
npm run dev       # API (--watch) + client, en parallèle
npm run build     # client : build de production dans client/dist
npm run seed      # régénère les données de démonstration
npm start         # API seule, en production

npm test --workspace=server              # suite complète
npm run test:watch --workspace=server    # en continu
npm run test:coverage --workspace=server # avec couverture
```

Les tests démarrent leur propre MongoDB en mémoire : aucune base installée n'est
nécessaire, et aucune donnée de développement n'est touchée.

## API (aperçu)

- `POST /api/auth/login` · `POST /api/auth/refresh` · `POST /api/auth/logout` · `GET /api/auth/me`
- `POST /api/auth/register` — **amorçage uniquement** : crée le premier administrateur
  quand la base ne contient aucun compte, puis répond `403`. Le rôle n'est jamais
  lu depuis la requête. Ensuite, la création de comptes passe par `/api/users`.
- `GET  /api/projects` (admin) · `GET /api/projects/dashboard` (admin) · `POST/PUT/DELETE /api/projects/:id` (admin)
- `GET  /api/public/projects` · `GET /api/public/projects/:slug` (vitrine publique)
- `GET/POST/PUT/DELETE /api/users` (admin)
- `POST /api/media/{image|model|plan|video|document}` (upload, admin/designer) → `{ media: { key, url, name, mime, size } }`
- `DELETE /api/media` — la clé doit correspondre exactement au format généré à l'upload
- `GET /api/health` (liveness) · `GET /api/ready` (readiness, `503` si Mongo est injoignable)
- `GET /sitemap.xml` · `GET /robots.txt`

### Authentification

Un cookie `bloomworks_refresh` (httpOnly, `SameSite=Strict`) porte la session longue ;
le client obtient un `accessToken` JWT court qu'il envoie via `Authorization: Bearer`.
`POST /api/auth/refresh` fait tourner la session : chaque jeton est à usage unique,
et rejouer un jeton déjà consommé invalide la session entière.

## Sécurité

- Validation Zod sur toutes les entrées ; rate-limiting sur `/api` et sur `/auth/{login,register,refresh}`
- Helmet (CSP stricte, `no-referrer`) + CORS restreint aux origines déclarées
- Mots de passe hachés (bcrypt, coût 12) ; refresh tokens stockés **hachés** (SHA-256), jamais en clair
- Clés de fichiers générées (`nanoid`), extensions assainies, types MIME filtrés par scope d'upload
- SVG servis en `Content-Disposition: attachment` — ils s'exécuteraient sinon sur l'origine de l'API
- Chemins de stockage confinés à `UPLOAD_DIR` (contrôle par segments, pas par préfixe de chaîne)
- Suppression d'un projet : nettoyage des médias en storage + des données liées
- Journalisation structurée (NDJSON) avec `x-request-id` et masquage automatique des champs sensibles
- Arrêt gracieux sur `SIGTERM`/`SIGINT` : drain des requêtes en cours avant fermeture

## Intégration continue

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) exécute à chaque push et PR :
la suite de tests serveur, le build client (artefact conservé 7 jours), et
`npm audit --audit-level=high`.
