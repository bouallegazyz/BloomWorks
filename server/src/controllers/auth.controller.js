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
import { ROLES } from '../types/index.js';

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

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'designer', title } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw conflict('Un compte existe deja avec cet email');

  const count = await User.countDocuments();
  const effectiveRole = count === 0 ? 'admin' : ROLES.includes(role) ? role : 'designer';
  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: effectiveRole,
    title: title ?? '',
  });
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