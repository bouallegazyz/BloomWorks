import { Schema, model } from 'mongoose';
import { AMENITY_CATEGORIES } from '../types/index.js';
import { haversineKm } from '../utils/distance.js';

const amenitySchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: AMENITY_CATEGORIES, default: 'CUSTOM' },
    lat: { type: Number },
    lng: { type: Number },
    distance: { type: Number },
    distanceMeters: { type: Number },
    description: { type: String, default: '' },
    icon: { type: String, default: 'map-pin' },
  },
  { timestamps: true },
);

amenitySchema.index({ project: 1, category: 1 });
amenitySchema.index({ project: 1, distanceMeters: 1 });

export const Amenity = model('Amenity', amenitySchema);

export async function recomputeAmenityDistances(projectId, lat, lng) {
  const amenities = await Amenity.find({ project: projectId })
    .where('lat')
    .ne(null)
    .where('lng')
    .ne(null);
  for (const amenity of amenities) {
    const km = haversineKm(lat, lng, amenity.lat ?? 0, amenity.lng ?? 0);
    amenity.distanceMeters = Math.round(km * 1000);
    amenity.distance = Math.round(km * 100 * 1.0) / 100;
    await amenity.save();
  }
}