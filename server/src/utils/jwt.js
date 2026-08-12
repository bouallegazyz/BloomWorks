import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { unauthorized } from './ApiError.js';

export function signAccessToken(payload) {
  if (!env.jwtSecret) throw new Error('JWT_SECRET non configure');
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtAccessExpiresIn,
  });
}

export function signRefreshToken(payload) {
  if (!env.jwtSecret) throw new Error('JWT_SECRET non configure');
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtRefreshExpiresIn,
  });
}

const isPayload = (decoded) => typeof decoded === 'object' && decoded !== null && 'sub' in decoded;

export function verifyAccessToken(token) {
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (!isPayload(decoded) || !decoded.role) throw new Error('payload invalide');
    return { sub: decoded.sub, role: decoded.role };
  } catch {
    throw unauthorized('Session expiree ou invalide');
  }
}

export function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (!isPayload(decoded) || decoded.kind !== 'refresh') throw new Error('payload invalide');
    return { sub: decoded.sub, kind: 'refresh' };
  } catch {
    throw unauthorized('Session expiree');
  }
}