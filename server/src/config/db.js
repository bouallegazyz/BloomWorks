import mongoose from 'mongoose';
import { env } from './env.js';
import { redactUri } from '../utils/redact.js';
import { logger } from '../utils/logger.js';

export async function connectDb() {
  mongoose.set('strictQuery', true);
  if (env.nodeEnv !== 'test') {
    mongoose.set('debug', env.nodeEnv === 'development');
  }
  await mongoose.connect(env.mongoUri);
  logger.info('mongodb connecte', { uri: redactUri(env.mongoUri) });

  // Une coupure survenant apres le demarrage n'apparaissait nulle part : le
  // service continuait a repondre 200 sur /api/health tout en echouant sur
  // chaque requete touchant la base.
  mongoose.connection.on('disconnected', () => logger.warn('mongodb deconnecte'));
  mongoose.connection.on('reconnected', () => logger.info('mongodb reconnecte'));
  mongoose.connection.on('error', (err) => logger.error('erreur mongodb', { err }));
}