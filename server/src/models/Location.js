import { Schema, model } from 'mongoose';

const locationSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, unique: true },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    country: { type: String, default: '' },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    zoom: { type: Number, default: 14 },
    mapProvider: { type: String, enum: ['mapbox', 'openstreetmap', 'google'], default: 'openstreetmap' },
    geocoded: { type: Boolean, default: false },
  },
  { timestamps: true },
);

locationSchema.index({ city: 1, country: 1 });

export const Location = model('Location', locationSchema);