import mongoose from 'mongoose';
import { connectDb } from './config/db.js';
import { env, assertEnv } from './config/env.js';
import { createApp } from './app.js';
import { logger } from './utils/logger.js';

/** Delai laisse aux requetes en cours avant de couper brutalement. */
const SHUTDOWN_TIMEOUT_MS = 10_000;

async function main() {
  // Avant toute connexion : une configuration invalide doit echouer en une
  // seconde, pas apres le timeout de Mongo.
  assertEnv(env, logger);

  await connectDb();
  const app = createApp();

  const server = app.listen(env.port, () => {
    logger.info('api demarree', {
      port: env.port,
      env: env.nodeEnv,
      storage: env.storageProvider,
      map: env.map.provider,
    });
  });

  // Un load balancer peut garder une connexion ouverte plus longtemps que le
  // drain ; sans ces valeurs, des sockets inactifs retardent l'arret.
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  setupShutdown(server);
}

/**
 * Arret propre : on cesse d'accepter du trafic, on laisse les requetes en vol
 * se terminer, puis on ferme la base. Sans cela, un redeploiement coupe les
 * reponses en cours et laisse des connexions Mongo orphelines.
 */
function setupShutdown(server) {
  let shuttingDown = false;

  const shutdown = async (signal) => {
    // Un second signal pendant le drain doit tuer immediatement : c'est le
    // comportement attendu quand un operateur insiste.
    if (shuttingDown) {
      logger.warn('second signal recu, arret immediat', { signal });
      process.exit(1);
    }
    shuttingDown = true;
    logger.info('arret demande', { signal });

    const forced = setTimeout(() => {
      logger.error('drain trop long, arret force', { timeoutMs: SHUTDOWN_TIMEOUT_MS });
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    // Ce timer ne doit pas maintenir la boucle d'evenements en vie a lui seul.
    forced.unref();

    try {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await mongoose.connection.close(false);
      logger.info('arret propre termine');
      clearTimeout(forced);
      process.exit(0);
    } catch (err) {
      logger.error('echec de l arret propre', { err });
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));

  // Une promesse rejetee non geree laisse le process dans un etat inconnu : on
  // journalise puis on rend la main a l'orchestrateur plutot que de continuer a
  // servir du trafic avec un etat potentiellement corrompu.
  process.on('unhandledRejection', (reason) => {
    logger.error('promesse rejetee non geree', { err: reason });
    void shutdown('unhandledRejection');
  });

  process.on('uncaughtException', (err) => {
    logger.error('exception non capturee', { err });
    void shutdown('uncaughtException');
  });
}

main().catch((err) => {
  logger.error('demarrage impossible', { err });
  process.exit(1);
});
