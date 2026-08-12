import { connectDb } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';

async function main() {
  if (!env.jwtSecret) {
    console.warn('[warn] JWT_SECRET non configure. Definissez-le en production.');
  }
  await connectDb();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[api] Bloomworks pret sur http://localhost:${env.port}`);
    console.log(`[api] stockage: ${env.storageProvider} | carte: ${env.map.provider}`);
  });
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});