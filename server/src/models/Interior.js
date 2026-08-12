import { Schema, model } from 'mongoose';
import { mediaRefSchema } from './_shared.js';

const interiorSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    images: { type: [mediaRefSchema], default: [] },
    tour360Url: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

interiorSchema.index({ project: 1, order: 1 });

export const Interior = model('Interior', interiorSchema);