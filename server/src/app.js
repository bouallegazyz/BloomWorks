import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { seoRouter } from './routes/seo.routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  const corsOrigins = env.clientUrl.split(',').map((s) => s.trim()).filter(Boolean);
  app.use(
    cors({
      origin: corsOrigins.length ? corsOrigins : true,
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/api', apiLimiter);

  if (env.storageProvider === 'local') {
    const dir = resolve(env.uploadDir);
    mkdirSync(dir, { recursive: true });
    app.use(
      '/media',
      express.static(dir, { maxAge: '1d', etag: true, fallthrough: false }),
    );
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, storage: env.storageProvider, map: env.map.provider });
  });

  app.use(seoRouter);
  app.use('/api', apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}