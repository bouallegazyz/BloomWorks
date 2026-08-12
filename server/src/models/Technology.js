import { Schema, model } from 'mongoose';
import { TECHNOLOGY_CATEGORIES } from '../types/index.js';
import { mediaRefSchema } from './_shared.js';

const technologySchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    icon: { type: String, default: 'hexagon' },
    image: { type: mediaRefSchema, default: null },
    category: { type: String, enum: TECHNOLOGY_CATEGORIES, default: 'OTHER' },
    specifications: { type: [String], default: [] },
  },
  { timestamps: true },
);

technologySchema.index({ project: 1, category: 1 });

export const Technology = model('Technology', technologySchema);