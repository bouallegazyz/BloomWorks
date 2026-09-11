# Bloomworks

A showcase platform for urban development and real estate projects — an elegant public-facing site + a professional management area (admins & designers).

Stack: **React 18 (Vite, JS)** on the client, **Node / Express / MongoDB (Mongoose)** on the server, local or S3/Cloudinary storage, OpenStreetMap or Mapbox for maps.

## Structure

```
client/                 user interface (Vite + React, per-page code splitting)
server/
  scripts/seed.js       demo dataset
  src/
    config/             env (dotenv), Mongo connection
    controllers/        business logic
    middleware/         auth, roles, upload, rate limiting, errors
    models/             Mongoose schemas (Project, Design, Model3D, Gallery,
                        Interior, VirtualTour, Technology, Amenity,
                        Document, Comment, User, Location, Annotation)
    routes/             REST API + robots.txt / sitemap.xml
    services/           auth (JWT), storage, maps
    storage/            LocalStorageProvider, S3Provider, CloudinaryProvider
    types/              shared enums
    validators/         Zod schemas for input validation
```

## API (overview)

- `POST /api/auth/login` · `POST /api/auth/refresh` · `POST /api/auth/logout`
- `GET  /api/projects` (admin) · `GET /api/projects/dashboard` (admin) · `POST/PUT/DELETE /api/projects/:id` (admin)
- `GET  /api/public/projects` · `GET /api/public/projects/:slug` (public showcase)
- `GET/POST/PUT/DELETE /api/users` (admin)
- `POST /api/media/{image|model|plan|video|document}` (upload, admin/designer) → `{ media: { key, url, name, mime, size } }`
- `GET /sitemap.xml` · `GET /robots.txt`

Authentication uses an httpOnly `bloomworks_refresh` cookie + a short-lived JWT `accessToken`; the client sends it via `Authorization: Bearer` or `x-admin-token`, and `/refresh` renews the session when needed.

## Security

- Zod validation on all inputs, rate limiting on `/api` and `/auth/login`
- Helmet + CORS restricted to `CLIENT_URL`
- Passwords hashed with bcrypt, generated file keys (`nanoid`), MIME types filtered by upload scope
- Project deletion: cleanup of stored media and related data
