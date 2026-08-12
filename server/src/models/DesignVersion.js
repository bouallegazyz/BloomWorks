import { Schema, model } from 'mongoose';
import { VERSION_STATUSES } from '../types/index.js';
import { mediaRefSchema } from './_shared.js';

const designVersionSchema = new Schema(
  {
    design: { type: Schema.Types.ObjectId, ref: 'Design', required: true, index: true },
    versionNumber: { type: Number, required: true },
    modelUrl: { type: String },
    previewImage: { type: mediaRefSchema, default: null },
    notes: { type: String, default: '' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: VERSION_STATUSES, default: 'DRAFT' },
    approvedAt: { type: Date },
  },
  { timestamps: true },
);

designVersionSchema.index({ design: 1, versionNumber: 1 }, { unique: true });
designVersionSchema.index({ design: 1, status: 1 });

export const DesignVersion = model('DesignVersion', designVersionSchema);