import mongoose from 'mongoose';
import { env } from './env.js';
import { redactUri } from '../utils/redact.js';

export async function connectDb() {
  mongoose.set('strictQuery', true);
  if (env.nodeEnv !== 'test') {
    mongoose.set('debug', env.nodeEnv === 'development');
  }
  await mongoose.connect(env.mongoUri);
  console.log(`[db] connecte a ${redactUri(env.mongoUri)}`);
}