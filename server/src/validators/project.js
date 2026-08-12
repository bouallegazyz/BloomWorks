import { z } from 'zod';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../types/index.js';
import { locationSchema, mediaRefSchema, objectIdSchema } from './common.js';

export const createProjectSchema = z.object({
  title: z.string().min(2, 'Titre requis').max(160),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug invalide').optional(),
  reference: z.string().max(40).optional(),
  description: z.string().optional().default(''),
  shortDescription: z.string().max(500).optional().default(''),
  client: z.string().max(120).optional().default(''),
  category: z.enum(PROJECT_CATEGORIES).optional().default('IMMOBILIER'),
  status: z.enum(PROJECT_STATUSES).optional().default('DRAFT'),
  location: locationSchema.optional(),
  mainImage: mediaRefSchema.nullable().optional(),
  gallery: z.array(mediaRefSchema).optional().default([]),
  assignedDesigners: z.array(objectIdSchema).optional().default([]),
});

export const updateProjectSchema = createProjectSchema.partial();

export const publishProjectSchema = z.object({
  status: z.enum(PROJECT_STATUSES),
});

export const queryProjectSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
  search: z.string().optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  category: z.enum(PROJECT_CATEGORIES).optional(),
  sort: z.enum(['createdAt', 'updatedAt', 'publishedAt', 'title', '-createdAt']).optional().default('-createdAt'),
});