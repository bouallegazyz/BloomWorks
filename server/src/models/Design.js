import { Schema, model } from 'mongoose';
import { DESIGN_STATUSES, DESIGN_TYPES } from '../types/index.js';
import { mediaRefSchema } from './_shared.js';

const designSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: DESIGN_TYPES, default: 'OTHER' },
    thumbnail: { type: mediaRefSchema, default: null },
    status: { type: String, enum: DESIGN_STATUSES, default: 'DRAFT' },
    currentVersion: { type: Number, default: 1 },
    assignedTo: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

designSchema.index({ project: 1, status: 1 });
designSchema.index({ project: 1, name: 1 }, { unique: true });

export const Design = model('Design', designSchema);