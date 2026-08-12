import { Schema, model } from 'mongoose';

const annotationSchema = new Schema(
  {
    model: { type: Schema.Types.ObjectId, ref: 'Model3D', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      z: { type: Number, required: true },
    },
    icon: { type: String, default: 'pin' },
    metadata: { type: Schema.Types.Mixed, default: {} },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export const Annotation = model('Annotation', annotationSchema);