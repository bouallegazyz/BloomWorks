import { Interior } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

export const listInteriors = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId ?? req.query.project;
  const interiors = projectId ? await Interior.find({ project: projectId }).sort({ order: 1 }) : [];
  res.json({ items: interiors.map(serialize) });
});

export const createInterior = asyncHandler(async (req, res) => {
  const interior = await Interior.create(req.body);
  res.status(201).json({ interior: serialize(interior) });
});

export const updateInterior = asyncHandler(async (req, res) => {
  const interior = await Interior.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!interior) throw notFound('Interieur introuvable');
  res.json({ interior: serialize(interior) });
});

export const deleteInterior = asyncHandler(async (req, res) => {
  const interior = await Interior.findByIdAndDelete(req.params.id);
  if (!interior) throw notFound('Interieur introuvable');
  res.json({ ok: true });
});