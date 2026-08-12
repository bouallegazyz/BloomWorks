import { z } from 'zod';

export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Identifiant invalide');

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
});

export const mediaRefSchema = z.object({
  key: z.string().optional(),
  url: z.string().url('URL invalide'),
  name: z.string().optional(),
  mime: z.string().optional(),
  size: z.number().optional(),
  caption: z.string().optional(),
});

export const locationSchema = z.object({
  address: z.string().default(''),
  city: z.string().default(''),
  country: z.string().default(''),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});