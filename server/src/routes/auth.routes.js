import { Router } from 'express';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/authenticate.js';
import { loginSchema, registerSchema } from '../validators/auth.js';
import * as auth from '../controllers/auth.controller.js';

export const authRouter = Router();

// `authLimiter` couvre aussi /register et /refresh : le premier est une route
// publique d'amorcage, le second consomme un cookie et interroge la base a
// chaque appel. Les laisser sur le quota generique de /api en faisait des
// cibles de force brute bien plus permissives que /login.
authRouter.post('/register', authLimiter, validate({ body: registerSchema }), auth.register);
authRouter.post('/login', authLimiter, validate({ body: loginSchema }), auth.login);
authRouter.post('/refresh', authLimiter, auth.refresh);
authRouter.post('/logout', auth.logout);
authRouter.get('/me', authenticate, auth.me);