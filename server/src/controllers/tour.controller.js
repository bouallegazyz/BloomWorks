import { VirtualTour } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

export const listTours = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId ?? req.query.project;
  const tours = projectId ? await VirtualTour.find({ project: projectId }).sort({ createdAt: -1 }) : [];
  res.json({ items: tours.map(serialize) });
});

export const createTour = asyncHandler(async (req, res) => {
  const tour = await VirtualTour.create(req.body);
  res.status(201).json({ tour: serialize(tour) });
});

export const updateTour = asyncHandler(async (req, res) => {
  const tour = await VirtualTour.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!tour) throw notFound('Visite introuvable');
  res.json({ tour: serialize(tour) });
});

export const deleteTour = asyncHandler(async (req, res) => {
  const tour = await VirtualTour.findByIdAndDelete(req.params.id);
  if (!tour) throw notFound('Visite introuvable');
  res.json({ ok: true });
});