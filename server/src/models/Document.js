import { Schema, model } from 'mongoose';
import { DOCUMENT_VISIBILITIES } from '../types/index.js';

const documentSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    fileUrl: { type: String, required: true },
    fileKey: { type: String },
    fileSize: { type: Number },
    fileMime: { type: String },
    type: { type: String, default: 'pdf' },
    version: { type: String, default: '1.0' },
    visibility: { type: String, enum: DOCUMENT_VISIBILITIES, default: 'PRIVATE' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

documentSchema.index({ project: 1, visibility: 1 });

export const Document = model('Document', documentSchema);