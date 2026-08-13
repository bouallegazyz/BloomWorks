# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Etape 1 — dependances completes (dev incluses) pour construire le client.
# ---------------------------------------------------------------------------
FROM node:22-alpine AS deps
WORKDIR /app

# Seuls les manifestes sont copies d'abord : tant qu'ils ne changent pas, le
# cache de couches evite de retelecharger tout le registre a chaque build.
COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
RUN npm ci

# ---------------------------------------------------------------------------
# Etape 2 — build du client (Vite -> client/dist).
# ---------------------------------------------------------------------------
FROM deps AS build
WORKDIR /app
COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# Etape 3 — dependances de production uniquement.
# ---------------------------------------------------------------------------
FROM node:22-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
RUN npm ci --omit=dev --workspace=server --include-workspace-root

# ---------------------------------------------------------------------------
# Etape 4 — image finale, sans outillage de build.
# ---------------------------------------------------------------------------
FROM node:22-alpine AS runtime
WORKDIR /app

# `tini` fait office de PID 1 : sans lui, le process node ne recoit pas
# proprement SIGTERM et l'arret gracieux ajoute dans index.js ne se declenche
# jamais lors d'un `docker stop`.
RUN apk add --no-cache tini

ENV NODE_ENV=production \
    PORT=4000 \
    UPLOAD_DIR=/app/server/uploads

COPY --from=prod-deps /app/node_modules ./node_modules
COPY package.json ./
COPY server ./server
COPY --from=build /app/client/dist ./client/dist

# Les medias en stockage local doivent survivre au remplacement du conteneur.
RUN mkdir -p "$UPLOAD_DIR" && chown -R node:node /app
VOLUME ["/app/server/uploads"]

# Jamais root : une faille d'ecriture de fichier reste alors confinee.
USER node

EXPOSE 4000

# Readiness plutot que liveness : le conteneur n'est « healthy » qu'une fois la
# base joignable, donc reellement capable de servir du trafic.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/api/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server/src/index.js"]
