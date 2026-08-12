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

export async function createRefreshSession(userId) {
  const token = signRefreshToken({ sub: userId, kind: 'refresh' });
  await User.updateOne(
    { _id: userId },
    {
      refreshToken: token,
      refreshTokenExpiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      lastLoginAt: new Date(),
    },
  );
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
  if (
    !user.refreshToken ||
    user.refreshToken !== supplied ||
    (user.refreshTokenExpiresAt && user.refreshTokenExpiresAt.getTime() < Date.now())
  ) {
    await clearRefreshSession(userId);
    throw unauthorized('Session expiree, reconnectez-vous');
  }
  return createRefreshSession(userId);
}

export const REFRESH_COOKIE = 'bloomworks_refresh';

export function refreshCookieOptions(secure) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: REFRESH_TTL_MS,
  };
}