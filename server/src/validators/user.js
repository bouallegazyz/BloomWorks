import { z } from 'zod';
import { ROLES } from '../types/index.js';

export const createUserSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(ROLES).default('designer'),
  title: z.string().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  title: z.string().optional(),
  role: z.enum(ROLES).optional(),
  active: z.boolean().optional(),
  avatar: z.string().url().optional().or(z.literal('')),
});