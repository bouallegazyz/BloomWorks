import { Comment } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, forbidden, notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

export const listComments = asyncHandler(async (req, res) => {
  const { design, version, project } = req.query;
  const filter = {};
  if (design) filter.design = design;
  if (version) filter.version = version;
  if (project) filter.project = project;
  if (!design && !version && !project) throw badRequest('design, version ou project requis');

  const comments = await Comment.find(filter)
    .sort({ createdAt: 1 })
    .populate('author', 'name role avatar');
  res.json({ items: comments.map(serialize) });
});

export const createComment = asyncHandler(async (req, res) => {
  const { design, version, project, body, parent = null } = req.body;
  if (!body?.trim()) throw badRequest('Contenu du commentaire requis');
  const comment = await Comment.create({
    design,
    version,
    project,
    body,
    parent,
    author: req.user?.sub,
  });
  const populated = await Comment.findById(comment._id).populate('author', 'name role avatar');
  res.status(201).json({ comment: serialize(populated) });
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw notFound('Commentaire introuvable');
  if (String(comment.author) !== req.user?.sub && req.user?.role !== 'admin') {
    throw forbidden('Modification non autorisee');
  }
  if (req.body.body !== undefined) comment.body = req.body.body;
  if (req.body.resolved !== undefined && req.user?.role === 'admin') comment.resolved = Boolean(req.body.resolved);
  await comment.save();
  res.json({ comment: serialize(comment) });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw notFound('Commentaire introuvable');
  if (String(comment.author) !== req.user?.sub && req.user?.role !== 'admin') {
    throw forbidden('Suppression non autorisee');
  }
  await Comment.deleteMany({ parent: comment._id });
  await Comment.findByIdAndDelete(comment._id);
  res.json({ ok: true });
});