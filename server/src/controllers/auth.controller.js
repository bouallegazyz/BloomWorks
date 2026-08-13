import { User } from '../models/index.js';
import {
  comparePassword,
  createRefreshSession,
  clearRefreshSession,
  hashPassword,
  refreshCookieOptions,
  rotateRefreshSession,
  REFRESH_COOKIE,
} from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { conflict, forbidden, unauthorized } from '../utils/ApiError.js';
import { signAccessToken, verifyRefreshToken } from '../utils/jwt.js';
import { env } from '../config/env.js';

export const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  title: user.title,
  avatar: user.avatar,
  active: user.active,
  lastLoginAt: user.lastLoginAt,
});

/**
 * Amorcage du premier administrateur, et rien d'autre.
 *
 * Cette route est publique par necessite : sans elle, une instance neuve n'a
 * aucun moyen de creer son premier compte. Elle est donc strictement limitee au
 * cas « base sans aucun utilisateur » :
 *
 *   - le role n'est jamais lu depuis la requete (il est absent de
 *     `registerSchema`), il vaut toujours `admin` ;
 *   - des qu'un utilisateur existe, la route repond 403 et la creation de
 *     comptes passe exclusivement par POST /api/users, reserve aux admins.
 *
 * Auparavant le role venait du corps de la requete : n'importe qui pouvait
 * s'attribuer `admin` sans authentification, a tout moment.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, title } = req.body;

  if ((await User.countDocuments()) > 0) {
    throw forbidden('Amorcage deja effectue : demandez a un administrateur de creer le compte');
  }

  const user = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    role: 'admin',
    title: title ?? '',
  });

  // Course entre deux amorcages concurrents : si un autre compte est apparu
  // entre le comptage et l'insertion, on retire le notre plutot que de laisser
  // deux administrateurs non voulus.
  if ((await User.countDocuments()) > 1) {
    await User.deleteOne({ _id: user._id });
    throw conflict('Amorcage concurrent detecte, reessayez');
  }

  res.status(201).json({ user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw unauthorized('Email ou mot de passe incorrect');
  }
  if (!user.active) throw forbidden('Compte desactive');

  const refresh = await createRefreshSession(user._id.toString());
  const access = signAccessToken({ sub: user._id.toString(), role: user.role });
  res.cookie(REFRESH_COOKIE, refresh, refreshCookieOptions(env.nodeEnv === 'production'));
  res.json({ accessToken: access, user: publicUser(user) });
});

export const refresh = asyncHandler(async (req, res) => {
  const supplied = req.cookies?.[REFRESH_COOKIE];
  if (!supplied) throw unauthorized('Session absente');
  const payload = verifyRefreshToken(supplied);
  const nextRefresh = await rotateRefreshSession(payload.sub, supplied);
  const user = await User.findById(payload.sub);
  if (!user || !user.active) throw unauthorized('Compte indisponible');
  const access = signAccessToken({ sub: user._id.toString(), role: user.role });
  res.cookie(REFRESH_COOKIE, nextRefresh, refreshCookieOptions(env.nodeEnv === 'production'));
  res.json({ accessToken: access, user: publicUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) await clearRefreshSession(req.user.sub);
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
  res.json({ ok: true });
});

export const me = asyncHandler(async (req, res) => {
  if (!req.user) throw unauthorized();
  const user = await User.findById(req.user.sub);
  if (!user) throw unauthorized();
  res.json({ user: publicUser(user) });
});