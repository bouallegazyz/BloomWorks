import { Schema, model } from 'mongoose';
import { TOUR_TYPES } from '../types/index.js';
import { mediaRefSchema } from './_shared.js';

const virtualTourSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    url: { type: String, default: '' },
    thumbnail: { type: mediaRefSchema, default: null },
    type: { type: String, enum: TOUR_TYPES, default: 'PANORAMA' },
    room: { type: String, default: '' },
  },
  { timestamps: true },
);

virtualTourSchema.index({ project: 1, type: 1 });

export const VirtualTour = model('VirtualTour', virtualTourSchema);