import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { unauthorized } from '../utils/ApiError.js';
import { signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

const REFRESH_TTL_MS = 30 * 24 * 3600 * 1000;

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

/**
 * Empreinte du refresh token telle qu'elle est stockee en base.
 *
 * Le jeton lui-meme n'est jamais persiste : une lecture de la collection
 * `users` (sauvegarde egaree, injection, acces support) donnait sinon des
 * sessions rejouables pendant 30 jours. SHA-256 suffit ici — contrairement a un
 * mot de passe, le jeton est deja une valeur aleatoire longue, donc hors de
 * portee d'une attaque par dictionnaire, et bcrypt couterait un hash complet a
 * chaque rafraichissement.
 */
function fingerprint(token) {
  return createHash('sha256').update(token).digest('hex');
}

/** Comparaison a temps constant entre l'empreinte stockee et la candidate. */
function fingerprintMatches(stored, candidate) {
  if (typeof stored !== 'string' || stored.length !== candidate.length) return false;
  return timingSafeEqual(Buffer.from(stored, 'hex'), Buffer.from(candidate, 'hex'));
}

export async function createRefreshSession(userId) {
  // `jti` rend chaque jeton unique. Sans lui, la charge utile ne contient que
  // `sub` et `kind`, et `iat` a une resolution d'une seconde : deux emissions
  // rapprochees produisaient un JWT rigoureusement identique. La rotation
  // n'avait donc aucun effet et un jeton rejoue restait valide.
  const token = signRefreshToken({ sub: userId, kind: 'refresh', jti: randomUUID() });
  await User.updateOne(
    { _id: userId },
    {
      refreshToken: fingerprint(token),
      refreshTokenExpiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      lastLoginAt: new Date(),
    },
  );
  // Le jeton en clair ne sort que d'ici, vers le cookie httpOnly.
  return token;
}

export async function clearRefreshSession(userId) {
  await User.updateOne({ _id: userId }, { refreshToken: null, refreshTokenExpiresAt: null });
}

export async function rotateRefreshSession(userId, supplied) {
  const user = await User.findById(userId);
  if (!user) throw unauthorized('Session expiree');

  let payload;
  try {
    payload = verifyRefreshToken(supplied);
  } catch {
    await clearRefreshSession(userId);
    throw unauthorized('Session expiree, reconnectez-vous');
  }

  if (payload.sub !== userId) {
    await clearRefreshSession(userId);
    throw unauthorized('Session invalide');
  }

  const expired = user.refreshTokenExpiresAt && user.refreshTokenExpiresAt.getTime() < Date.now();

  if (
    !user.refreshToken ||
    expired ||
    !fingerprintMatches(user.refreshToken, fingerprint(supplied))
  ) {
    // Jeton inconnu ou deja tourne : on invalide toute la session plutot que de
    // laisser un jeton vole coexister avec le jeton legitime.
    await clearRefreshSession(userId);
    throw unauthorized('Session expiree, reconnectez-vous');
  }

  return createRefreshSession(userId);
}

export const REFRESH_COOKIE = 'bloomworks_refresh';

export function refreshCookieOptions(secure) {
  return {
    httpOnly: true,
    // `strict` plutot que `lax` : ce cookie ne sert qu'a POST /auth/refresh,
    // appele en XHR depuis l'application. Aucune navigation entrante n'en a
    // besoin, autant le rendre inutilisable en contexte cross-site.
    sameSite: 'strict',
    secure,
    path: '/',
    maxAge: REFRESH_TTL_MS,
  };
}
