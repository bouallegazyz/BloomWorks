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
