import { after, before, beforeEach } from 'node:test';
import mongoose from 'mongoose';

/**
 * Socle commun des tests d'integration.
 *
 * Un MongoDB ephemere est demarre en memoire : la suite n'exige aucun service
 * installe et ne peut pas polluer une base de developpement. Les variables
 * d'environnement sont posees AVANT le premier import applicatif, car
 * `config/env.js` fige sa configuration au chargement du module.
 */

const TEST_ENV = {
  NODE_ENV: 'test',
  JWT_SECRET: 'secret-de-test-suffisamment-long-pour-passer-la-validation',
  CLIENT_URL: 'http://localhost:5173',
  STORAGE_PROVIDER: 'local',
  MAP_PROVIDER: 'openstreetmap',
  LOG_LEVEL: 'silent',
};

export function applyTestEnv() {
  for (const [key, value] of Object.entries(TEST_ENV)) process.env[key] = value;
  // Chaque suite ecrit dans son propre dossier de medias.
  process.env.UPLOAD_DIR ??= `test-uploads/${process.pid}`;
}

/**
 * Demarre Mongo en memoire pour le fichier de test courant, purge les
 * collections entre chaque cas, puis nettoie tout a la fin.
 *
 * Renvoie un accesseur `app()` plutot que l'application directement : les
 * modules applicatifs ne doivent etre importes qu'une fois `MONGODB_URI` connu.
 */
export function withDatabase() {
  let mongod;
  let app;

  before(async () => {
    applyTestEnv();

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri('bloomworks-test');

    await mongoose.connect(process.env.MONGODB_URI);

    const { createApp } = await import('../../src/app.js');
    app = createApp();
  });

  beforeEach(async () => {
    // Isolation entre cas : on vide les collections plutot que de recreer le
    // serveur, bien plus rapide et suffisant ici.
    const { collections } = mongoose.connection;
    await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
  });

  after(async () => {
    await mongoose.connection.close(false);
    await mongod?.stop();
  });

  return () => app;
}

/** Identifiants de reference utilises par les tests d'authentification. */
export const FIXTURES = {
  admin: {
    name: 'Admin Test',
    email: 'admin@example.test',
    password: 'motdepasse-de-test-1234',
  },
  designer: {
    name: 'Designer Test',
    email: 'designer@example.test',
    password: 'motdepasse-de-test-5678',
  },
};
