import { z } from 'zod';
import { ROLES } from '../types/index.js';

export const registerSchema = z.object({
  name: z.string().min(2, 'Nom trop court').max(80),
  email: z.string().email('Email invalide'),
  password: z.string().min(8, '8 caracteres minimum'),
  role: z.enum(ROLES).default('designer'),
  title: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});