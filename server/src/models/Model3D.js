import { Schema, model } from 'mongoose';
import { MODEL_FORMATS } from '../types/index.js';
import { mediaRefSchema } from './_shared.js';

const model3dSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    design: { type: Schema.Types.ObjectId, ref: 'Design', default: null },
    name: { type: String, required: true },
    format: { type: String, enum: MODEL_FORMATS, default: 'glb' },
    file: { type: mediaRefSchema, required: true },
    sizeBytes: { type: Number },
    dracoCompressed: { type: Boolean, default: false },
    version: { type: String, default: 'v1' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

model3dSchema.index({ project: 1, design: 1 });
model3dSchema.index({ format: 1 });

export const Model3D = model('Model3D', model3dSchema);