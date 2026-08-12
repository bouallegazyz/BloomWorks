import { z } from 'zod';
import { DESIGN_STATUSES, DESIGN_TYPES } from '../types/index.js';
import { mediaRefSchema, objectIdSchema } from './common.js';

export const createDesignSchema = z.object({
  project: objectIdSchema,
  name: z.string().min(1).max(160),
  description: z.string().optional().default(''),
  type: z.enum(DESIGN_TYPES).default('OTHER'),
  thumbnail: mediaRefSchema.nullable().optional(),
  assignedTo: z.array(objectIdSchema).optional().default([]),
});

export const updateDesignSchema = z.object({
  name: z.string().min(1).max(160).optional(),
  description: z.string().optional(),
  type: z.enum(DESIGN_TYPES).optional(),
  thumbnail: mediaRefSchema.nullable().optional(),
  status: z.enum(DESIGN_STATUSES).optional(),
  assignedTo: z.array(objectIdSchema).optional(),
});

export const createVersionSchema = z.object({
  design: objectIdSchema,
  modelUrl: z.string().url('URL du modele invalide').optional(),
  previewImage: mediaRefSchema.nullable().optional(),
  notes: z.string().optional().default(''),
  // Une version se cree en brouillon ou en revue uniquement : les statuts
  // APPROVED / CHANGES_REQUESTED ne sont atteints que par la revue admin.
  status: z.enum(['DRAFT', 'IN_REVIEW']).optional().default('DRAFT'),
});

export const reviewVersionSchema = z.object({
  status: z.enum(['APPROVED', 'CHANGES_REQUESTED', 'IN_REVIEW']),
  note: z.string().optional(),
});

export const annotationSchema = z.object({
  model: objectIdSchema,
  title: z.string().min(1),
  description: z.string().default(''),
  position: z.object({
    x: z.number(),
    y: z.number(),
    z: z.number(),
  }),
  icon: z.string().default('pin'),
  metadata: z.record(z.unknown()).optional(),
});