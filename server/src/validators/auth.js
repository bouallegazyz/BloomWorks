import { z } from 'zod';

// `role` est volontairement absent de ce schema : /auth/register n'amorce que le
// tout premier compte administrateur (voir auth.controller.js). Accepter un role
// fourni par le client permettait a n'importe qui de se creer un compte admin
// sans authentification.
export const registerSchema = z.object({
  name: z.string().min(2, 'Nom trop court').max(80),
  email: z.string().email('Email invalide'),
  password: z.string().min(12, '12 caracteres minimum'),
  title: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});