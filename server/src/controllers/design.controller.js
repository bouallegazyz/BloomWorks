import { Design, DesignVersion, Comment } from '../models/index.js';
import { storage } from '../storage/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

const serializeWithThumb = (doc) => {
  const obj = doc.lean?.() ? doc : doc.toObject();
  return { ...obj, id: String(doc._id) };
};

export const listDesigns = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId ?? req.query.project;
  if (!projectId) throw badRequest('project requis');
  const designs = await Design.find({ project: projectId })
    .sort({ createdAt: -1 })
    .populate('assignedTo', 'name email title');
  const items = await Promise.all(
    designs.map(async (d) => {
      const versions = await DesignVersion.find({ design: d._id })
        .sort({ versionNumber: -1 })
        .select('-__v');
      return { ...serialize(d), versions: versions.map(serialize) };
    }),
  );
  res.json({ items });
});

export const getDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id).populate('assignedTo', 'name email title');
  if (!design) throw notFound('Design introuvable');
  const versions = await DesignVersion.find({ design: design._id })
    .sort({ versionNumber: -1 })
    .populate('uploadedBy', 'name email title role');
  const comments = await Comment.find({ design: design._id })
    .sort({ createdAt: 1 })
    .populate('author', 'name role avatar');
  res.json({ design: { ...serialize(design), versions: versions.map(serialize), comments } });
});

export const createDesign = asyncHandler(async (req, res) => {
  const design = await Design.create({ ...req.body, createdBy: req.user?.sub });
  res.status(201).json({ design: serialize(design) });
});

export const updateDesign = asyncHandler(async (req, res) => {
  const design = await Design.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!design) throw notFound('Design introuvable');
  res.json({ design: serialize(design) });
});

export const deleteDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) throw notFound('Design introuvable');
  const versions = await DesignVersion.find({ design: design._id });
  for (const v of versions) {
    if (v.modelUrl) await storage.remove(v.modelUrl).catch(() => undefined);
  }
  await DesignVersion.deleteMany({ design: design._id });
  await Comment.deleteMany({ design: design._id });
  await Design.findByIdAndDelete(design._id);
  res.json({ ok: true });
});

export const createVersion = asyncHandler(async (req, res) => {
  const { design, modelUrl, previewImage, notes, status = 'DRAFT' } = req.body;
  const parent = await Design.findById(design);
  if (!parent) throw notFound('Design introuvable');

  // Deux creations simultanees peuvent lire le meme `versionNumber` puis
  // entrer en collision avec l'index unique { design, versionNumber }. On
  // recalcule et on retente (E11000) au lieu de laisser l'utilisateur echouer.
  let version;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const last = await DesignVersion.findOne({ design }).sort({ versionNumber: -1 });
    const versionNumber = (last?.versionNumber ?? 0) + 1;
    try {
      version = await DesignVersion.create({
        design,
        versionNumber,
        modelUrl,
        previewImage: previewImage ?? null,
        notes,
        status,
        uploadedBy: req.user?.sub,
      });
      parent.currentVersion = versionNumber;
      await parent.save();
      break;
    } catch (err) {
      if (err?.code !== 11000 || attempt === 2) throw err;
    }
  }

  res.status(201).json({ version: serialize(version) });
});

export const reviewVersion = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const version = await DesignVersion.findById(req.params.id);
  if (!version) throw notFound('Version introuvable');
  // La version doit appartenir au design du chemin, sinon on refuserait une
  // revue ciblee sur le mauvais design sans etre bloque par le middleware.
  if (String(version.design) !== String(req.params.designId)) {
    throw badRequest('Version incompatible avec le design');
  }

  version.status = status;
  if (status === 'APPROVED') version.approvedAt = new Date();
  else if (version.approvedAt) version.approvedAt = null;
  await version.save();

  const design = await Design.findById(version.design);
  if (design) {
    if (status === 'APPROVED') {
      design.status = 'APPROVED';
    } else if (design.status === 'APPROVED') {
      // La version revuee n'est plus approuvee : on ne laisse pas le design
      // bloquer a APPROVED si c'etait la version courante.
      const latest = await DesignVersion.findOne({ design: design._id }).sort({ versionNumber: -1 });
      if (latest && String(latest._id) === String(version._id)) {
        design.status = 'IN_PROGRESS';
      }
    }
    await design.save();
  }

  if (note) {
    await Comment.create({ design: version.design, version: version._id, author: req.user?.sub, body: note });
  }

  res.json({ version: serialize(version) });
});

export const listVersions = asyncHandler(async (req, res) => {
  const versions = await DesignVersion.find({ design: req.params.designId })
    .sort({ versionNumber: -1 })
    .populate('uploadedBy', 'name email title role');
  res.json({ items: versions.map(serializeWithThumb) });
});