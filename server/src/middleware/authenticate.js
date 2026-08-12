import { verifyAccessToken } from '../utils/jwt.js';
import { unauthorized } from '../utils/ApiError.js';

export function authenticate(req, _res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    next(unauthorized('Token manquant'));
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    req.user = { ...payload, token };
    next();
  } catch (err) {
    next(err);
  }
}