import { Technology } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

export const listTechnologies = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId ?? req.query.project;
  const technologies = projectId
    ? await Technology.find({ project: projectId }).sort({ createdAt: -1 })
    : [];
  res.json({ items: technologies.map(serialize) });
});

export const createTechnology = asyncHandler(async (req, res) => {
  const technology = await Technology.create(req.body);
  res.status(201).json({ technology: serialize(technology) });
});

export const updateTechnology = asyncHandler(async (req, res) => {
  const technology = await Technology.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!technology) throw notFound('Technologie introuvable');
  res.json({ technology: serialize(technology) });
});

export const deleteTechnology = asyncHandler(async (req, res) => {
  const technology = await Technology.findByIdAndDelete(req.params.id);
  if (!technology) throw notFound('Technologie introuvable');
  res.json({ ok: true });
});