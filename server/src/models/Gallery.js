import { Schema, model } from 'mongoose';
import { RENDER_CATEGORIES } from '../types/index.js';
import { mediaRefSchema } from './_shared.js';

const gallerySchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, enum: RENDER_CATEGORIES, default: 'EXTERIOR' },
    images: { type: [mediaRefSchema], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

gallerySchema.index({ project: 1, category: 1 });

export const Gallery = model('Gallery', gallerySchema);