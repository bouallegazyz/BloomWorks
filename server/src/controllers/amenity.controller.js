import { Amenity, Location, Project, recomputeAmenityDistances } from '../models/index.js';
import { maps } from '../services/maps/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, notFound } from '../utils/ApiError.js';
import { haversineKm } from '../utils/distance.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

async function resolveCoords(project, input) {
  if (input.lat != null && input.lng != null) {
    return { lat: input.lat, lng: input.lng };
  }
  if (project.location?.lat != null && project.location?.lng != null) {
    return { lat: project.location.lat, lng: project.location.lng };
  }
  const query = input.query ?? project.location?.address;
  if (query) {
    const found = await maps.geocodeAddress(query);
    if (found) return found;
  }
  return null;
}

export const listAmenities = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId ?? req.query.project;
  const amenities = projectId
    ? await Amenity.find({ project: projectId }).sort({ distanceMeters: 1, name: 1 })
    : [];
  res.json({ items: amenities.map(serialize) });
});

export const createAmenity = asyncHandler(async (req, res) => {
  const { project, name, category = 'CUSTOM', lat, lng, query, distance, description, icon } = req.body;
  const projectDoc = await Project.findById(project);
  if (!projectDoc) throw notFound('Projet introuvable');

  const coords = await resolveCoords(projectDoc, { lat, lng, query });
  const amenityData = { project, name, category, description, icon };

  if (coords) {
    amenityData.lat = coords.lat;
    amenityData.lng = coords.lng;
    const km = haversineKm(
      projectDoc.location?.lat ?? coords.lat,
      projectDoc.location?.lng ?? coords.lng,
      coords.lat,
      coords.lng,
    );
    amenityData.distanceMeters = Math.round(km * 1000);
    amenityData.distance = distance ?? Math.round(km * 100) / 100;
  }

  const amenity = await Amenity.create(amenityData);
  res.status(201).json({ amenity: serialize(amenity) });
});

export const updateAmenity = asyncHandler(async (req, res) => {
  const amenity = await Amenity.findById(req.params.id);
  if (!amenity) throw notFound('Point d\'interet introuvable');
  const { name, category, lat, lng, query, distance, description, icon } = req.body;

  const projectDoc = await Project.findById(amenity.project);
  if (projectDoc) {
    const coords = await resolveCoords(projectDoc, { lat, lng, query });
    if (coords) {
      amenity.lat = coords.lat;
      amenity.lng = coords.lng;
      const km = haversineKm(
        projectDoc.location?.lat ?? coords.lat,
        projectDoc.location?.lng ?? coords.lng,
        coords.lat,
        coords.lng,
      );
      amenity.distanceMeters = Math.round(km * 1000);
      amenity.distance = distance ?? Math.round(km * 100) / 100;
    }
  }

  if (name !== undefined) amenity.name = name;
  if (category !== undefined) amenity.category = category;
  if (description !== undefined) amenity.description = description;
  if (icon !== undefined) amenity.icon = icon;
  await amenity.save();
  res.json({ amenity: serialize(amenity) });
});

export const recomputeDistances = asyncHandler(async (req, res) => {
  const { project } = req.body ?? req.query;
  if (!project) throw badRequest('project requis');
  const projectDoc = await Project.findById(project);
  if (!projectDoc) throw notFound('Projet introuvable');
  const location = await Location.findOne({ project });
  if (!location) throw badRequest('Localisation non definie');

  await recomputeAmenityDistances(project, location.lat, location.lng);
  res.json({ ok: true });
});

export const deleteAmenity = asyncHandler(async (req, res) => {
  const amenity = await Amenity.findByIdAndDelete(req.params.id);
  if (!amenity) throw notFound('Point d\'interet introuvable');
  res.json({ ok: true });
});