import { Document } from '../models/index.js';
import { storage } from '../storage/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { forbidden, notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

const VISIBLE_TO = {
  PUBLIC: ['public', 'designer', 'admin'],
  PRIVATE: ['designer', 'admin'],
  ADMIN_ONLY: ['admin'],
  DESIGNER_ONLY: ['designer', 'admin'],
};

const roleOf = (req) => req.user?.role ?? 'public';

function visibilityFilter(role) {
  if (role === 'public') return { visibility: 'PUBLIC' };
  if (role === 'admin') return { visibility: { $in: ['PUBLIC', 'PRIVATE', 'ADMIN_ONLY', 'DESIGNER_ONLY'] } };
  return { visibility: { $in: ['PUBLIC', 'PRIVATE', 'DESIGNER_ONLY'] } };
}

export const listDocuments = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId ?? req.query.project;
  const role = roleOf(req);
  const filter = { project: projectId, ...visibilityFilter(role) };
  const docs = projectId
    ? await Document.find(filter).sort({ createdAt: -1 }).populate('uploadedBy', 'name')
    : [];
  res.json({ items: docs.map(serialize) });
});

export const getDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw notFound('Document introuvable');
  const role = roleOf(req);
  if (VISIBLE_TO[doc.visibility]?.includes(role)) {
    res.json({ document: serialize(doc) });
    return;
  }
  throw forbidden('Document non accessible');
});

export const downloadDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw notFound('Document introuvable');
  const role = roleOf(req);
  if (!VISIBLE_TO[doc.visibility]?.includes(role)) throw forbidden('Document non accessible');

  const url = doc.fileKey ? await storage.getUrl(doc.fileKey) : doc.fileUrl;
  res.json({ url, document: serialize(doc) });
});

export const createDocument = asyncHandler(async (req, res) => {
  const doc = await Document.create({ ...req.body, uploadedBy: req.user?.sub });
  res.status(201).json({ document: serialize(doc) });
});

export const updateDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!doc) throw notFound('Document introuvable');
  res.json({ document: serialize(doc) });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw notFound('Document introuvable');
  if (doc.fileKey) await storage.remove(doc.fileKey).catch(() => undefined);
  await Document.findByIdAndDelete(doc._id);
  res.json({ ok: true });
});