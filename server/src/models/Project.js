import { Schema, model } from 'mongoose';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../types/index.js';
import { mediaRefSchema } from './_shared.js';
import { slug } from '../utils/slug.js';

const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    reference: { type: String, unique: true, sparse: true, trim: true },
    description: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    client: { type: String, trim: true, default: '' },
    category: { type: String, enum: PROJECT_CATEGORIES, default: 'IMMOBILIER' },
    status: { type: String, enum: PROJECT_STATUSES, default: 'DRAFT', index: true },
    location: {
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      country: { type: String, default: '' },
      lat: { type: Number },
      lng: { type: Number },
    },
    mainImage: { type: mediaRefSchema, default: null },
    gallery: { type: [mediaRefSchema], default: [] },
    assignedDesigners: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    publishedAt: { type: Date },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

projectSchema.pre('validate', function (next) {
  if (!this.slug || !this.slug.trim()) {
    this.slug = slug(this.title);
  }
  next();
});

projectSchema.index({ title: 'text', reference: 'text', client: 'text' });
projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ publishedAt: -1 });

export const Project = model('Project', projectSchema);