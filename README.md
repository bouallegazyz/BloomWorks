# Bloomworks

Plateforme de présentation de projets urbains et immobiliers — vitrine publique élégante + espace de gestion professionnel (admin & designers).

Stack : **React 18 (Vite, JS)** côté client, **Node / Express / MongoDB (Mongoose)** côté serveur, storage local ou S3/Cloudinary, cartographie OpenStreetMap ou Mapbox.

## Structure

```
client/                 interface (Vite + React, code splitting par page)
server/
  scripts/seed.js       jeu de données de démonstration
  src/
    config/             env (dotenv), connexion Mongo
    controllers/        logique métier
    middleware/         auth, rôles, upload, rate-limit, erreurs
    models/             schémas Mongoose (Project, Design, Model3D, Gallery,
                        Interior, VirtualTour, Technology, Amenity,
                        Document, Comment, User, Location, Annotation)
    routes/             API REST + robots.txt / sitemap.xml
    services/           auth (jwt), storage, cartes
    storage/            LocalStorageProvider, S3Provider, CloudinaryProvider
    types/              enums partagés
    validators/         schémas Zod validés à l'entrée
```

## Démarrage rapide

Prérequis : Node ≥ 20, MongoDB (local ou Atlas).

```bash
# 1) dépendances (workspace npm à la racine)
npm install

# 2) configuration serveur — copier .env.example en server/.env
#    et définir au minimum JWT_SECRET et MONGODB_URI
cd server && npm run seed   # données de démo + comptes
npm run dev                 # API sur http://localhost:4000

# 3) client (autre terminal)
cd client && npm run dev    # http://localhost:5173
```

### Comptes de démonstration (seed)

| Rôle    | Email               | Mot de passe |
| ------- | ------------------- | ------------ |
| admin   | admin@bloomworks.test | admin1234    |
| designer| lina@bloomworks.test  | design1234   |
| designer| yanis@bloomworks.test | design1234  |

Front : `http://localhost:5173/connexion` · Admin : `http://localhost:5173/admin` (ajouté au menu une fois connecté).

## Configuration

Variables clés (`server/.env`) :

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `PORT` | Port de l’API | `4000` |
| `MONGODB_URI` | URI MongoDB | `mongodb://127.0.0.1:27017/bloomworks` |
| `JWT_SECRET` | Secret des tokens | vide (avertissement au boot) |
| `CLIENT_URL` | Origin(s) CORS autorisées | `http://localhost:5173` |
| `STORAGE_PROVIDER` | `local`, `s3` ou `cloudinary` | `local` |
| `PUBLIC_BASE_URL` | Domaine public (robots/sitemap) | dérivé de `CLIENT_URL` |
| `MAP_PROVIDER` | `openstreetmap` ou `mapbox` | `openstreetmap` |

Côté client, `VITE_API_URL` permet de pointer l’API si elle n’est pas servie en proxy (voir `client/vite.config.js`).

## Commandes

```bash
npm run dev      # API (--watch)
npm run seed     # régénère les données de démonstration
npm run build    # client : build de production dans client/dist
```

## API (aperçu)

- `POST /api/auth/login` · `POST /api/auth/refresh` · `POST /api/auth/logout`
- `GET  /api/projects` (admin) · `GET /api/projects/dashboard` (admin) · `POST/PUT/DELETE /api/projects/:id` (admin)
- `GET  /api/public/projects` · `GET /api/public/projects/:slug` (vitrine publique)
- `GET/POST/PUT/DELETE /api/users` (admin)
- `POST /api/media/{image|model|plan|video|document}` (upload, admin/designer) → `{ media: { key, url, name, mime, size } }`
- `GET /sitemap.xml` · `GET /robots.txt`

L’authentification utilise un cookie `bloomworks_refresh` (httpOnly) + un `accessToken` JWT court ; le client l’envoie via `Authorization: Bearer` ou `x-admin-token`, et `/refresh` renouvelle la session si nécessaire.

## Sécurité

- Validation Zod sur toutes les entrées, rate-limiting sur `/api` et `/auth/login`
- Helmet + CORS restreint à `CLIENT_URL`
- Mots de passe hachés (bcrypt), clés de fichiers générées (`nanoid`), types MIME filtrés par scope d’upload
- Suppression d’un projet : nettoyage des médias en storage + des données liées