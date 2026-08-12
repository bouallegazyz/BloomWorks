import { Gallery } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

export const listGalleries = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId ?? req.query.project;
  const galleries = projectId ? await Gallery.find({ project: projectId }).sort({ createdAt: -1 }) : [];
  res.json({ items: galleries.map(serialize) });
});

export const getGallery = asyncHandler(async (req, res) => {
  const gallery = await Gallery.findById(req.params.id);
  if (!gallery) throw notFound('Galerie introuvable');
  res.json({ gallery: serialize(gallery) });
});

export const createGallery = asyncHandler(async (req, res) => {
  const gallery = await Gallery.create({ ...req.body, createdBy: req.user?.sub });
  res.status(201).json({ gallery: serialize(gallery) });
});

export const updateGallery = asyncHandler(async (req, res) => {
  const gallery = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!gallery) throw notFound('Galerie introuvable');
  res.json({ gallery: serialize(gallery) });
});

export const deleteGallery = asyncHandler(async (req, res) => {
  const gallery = await Gallery.findByIdAndDelete(req.params.id);
  if (!gallery) throw notFound('Galerie introuvable');
  res.json({ ok: true });
});