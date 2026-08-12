import { Model3D, Annotation } from '../models/index.js';
import { storage } from '../storage/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

export const listModels = asyncHandler(async (req, res) => {
  const projectId = req.query.project;
  const filter = projectId ? { project: projectId } : {};
  const models = await Model3D.find(filter).sort({ createdAt: -1 }).populate('design', 'name');
  res.json({ items: models.map(serialize) });
});

export const getModel = asyncHandler(async (req, res) => {
  const model = await Model3D.findById(req.params.id).populate('design', 'name');
  if (!model) throw notFound('Modele introuvable');
  const annotations = await Annotation.find({ model: model._id }).sort({ createdAt: 1 });
  res.json({ model: serialize(model), annotations: annotations.map(serialize) });
});

export const createModel = asyncHandler(async (req, res) => {
  const { project, design = null, name, format = 'glb', file, sizeBytes, dracoCompressed = false, version = 'v1' } = req.body;
  if (!file?.url) throw badRequest('Fichier du modele requis');
  const model = await Model3D.create({
    project,
    design,
    name: name || file.name || 'Modele 3D',
    format,
    file,
    sizeBytes,
    dracoCompressed,
    version,
    uploadedBy: req.user?.sub,
  });
  res.status(201).json({ model: serialize(model) });
});

export const updateModel = asyncHandler(async (req, res) => {
  const model = await Model3D.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!model) throw notFound('Modele introuvable');
  res.json({ model: serialize(model) });
});

export const deleteModel = asyncHandler(async (req, res) => {
  const model = await Model3D.findById(req.params.id);
  if (!model) throw notFound('Modele introuvable');
  if (model.file.key) await storage.remove(model.file.key).catch(() => undefined);
  await Annotation.deleteMany({ model: model._id });
  await Model3D.findByIdAndDelete(model._id);
  res.json({ ok: true });
});

export const listAnnotations = asyncHandler(async (req, res) => {
  const annotations = await Annotation.find({ model: req.params.id }).sort({ createdAt: 1 });
  res.json({ items: annotations.map(serialize) });
});

export const createAnnotation = asyncHandler(async (req, res) => {
  const annotation = await Annotation.create({ ...req.body, createdBy: req.user?.sub });
  res.status(201).json({ annotation: serialize(annotation) });
});

export const updateAnnotation = asyncHandler(async (req, res) => {
  const annotation = await Annotation.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!annotation) throw notFound('Annotation introuvable');
  res.json({ annotation: serialize(annotation) });
});

export const deleteAnnotation = asyncHandler(async (req, res) => {
  const annotation = await Annotation.findByIdAndDelete(req.params.id);
  if (!annotation) throw notFound('Annotation introuvable');
  res.json({ ok: true });
});