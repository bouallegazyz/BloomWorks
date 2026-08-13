import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { mkdirSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { seoRouter } from './routes/seo.routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { requestId, requestLogger } from './middleware/requestLogger.js';

/**
 * En-tetes appliques aux medias servis en stockage local.
 *
 * Un SVG est un document actif : ouvert directement dans un onglet, il execute
 * ses propres <script> sur l'origine de l'API — la ou vivent les cookies de
 * session. Comme le scope `image` accepte image/svg+xml, on force le
 * telechargement de ces fichiers ; leur usage legitime (<img src>) n'est pas
 * affecte par Content-Disposition.
 */
function mediaHeaders(res, filePath) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extname(filePath).toLowerCase() === '.svg') {
    res.setHeader('Content-Disposition', 'attachment');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  }
}

export function createApp() {
  const app = express();

  // Derriere un reverse proxy (nginx, Fly, Render) : sans cela `req.ip` vaut
  // l'IP du proxy et le rate-limiting devient global au lieu d'etre par client.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // En tete de chaine : tout ce qui suit, erreurs comprises, est correle.
  app.use(requestId);
  app.use(requestLogger);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      // L'API ne rend aucun HTML : la politique la plus stricte possible
      // couvre les seules reponses risquees, les medias televerses.
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'none'"],
          formAction: ["'none'"],
        },
      },
      referrerPolicy: { policy: 'no-referrer' },
    }),
  );

  // `env.corsOrigins` est valide au demarrage : une liste vide fait echouer le
  // boot plutot que de retomber sur `origin: true`, qui reflete n'importe
  // quelle origine alors que les requetes portent des cookies.
  app.use(cors({ origin: env.corsOrigins, credentials: true }));

  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/api', apiLimiter);

  if (env.storageProvider === 'local') {
    const dir = resolve(env.uploadDir);
    mkdirSync(dir, { recursive: true });
    app.use(
      '/media',
      express.static(dir, {
        maxAge: '1d',
        etag: true,
        fallthrough: false,
        index: false,
        dotfiles: 'deny',
        setHeaders: mediaHeaders,
      }),
    );
  }

  // Liveness : le processus repond-il ? Ne doit dependre d'aucune ressource
  // externe, sinon un incident Mongo declenche un redemarrage en boucle.
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      storage: env.storageProvider,
      map: env.map.provider,
      uptime: Math.round(process.uptime()),
    });
  });

  // Readiness : peut-on servir du trafic utile ? Un orchestrateur retire
  // l'instance du pool tant que la base n'est pas jointe.
  app.get('/api/ready', (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      ready: connected,
      db: connected ? 'connected' : 'disconnected',
    });
  });

  app.use(seoRouter);
  app.use('/api', apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
