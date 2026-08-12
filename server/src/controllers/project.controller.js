import {
  Amenity,
  Annotation,
  Comment,
  Design,
  DesignVersion,
  Document,
  Gallery,
  Interior,
  Location,
  Model3D,
  Project,
  Technology,
  User,
  VirtualTour,
} from '../models/index.js';
import { storage } from '../storage/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, notFound } from '../utils/ApiError.js';

const serialize = (doc) => {
  const obj = doc.toObject?.() ?? doc;
  return { ...obj, id: String(doc._id) };
};

const SORT_MAP = { createdAt: -1, updatedAt: -1, publishedAt: -1, title: 1 };

export const listProjects = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));
  const search = typeof req.query.search === 'string' ? req.query.search : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  const sortParam = typeof req.query.sort === 'string' ? req.query.sort : '-createdAt';

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (req.user?.role === 'designer') filter.assignedDesigners = req.user.sub;
  if (search) filter.$text = { $search: search };

  const sort = {};
  const field = sortParam.replace(/^-/, '');
  sort[field] = SORT_MAP[field] ?? (sortParam.startsWith('-') ? -1 : 1);

  const total = await Project.countDocuments(filter);
  const projects = await Project.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('assignedDesigners', 'name email title');

  res.json({ items: projects.map(serialize), total, page, pages: Math.ceil(total / limit), limit });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate('assignedDesigners', 'name email title');
  if (!project) throw notFound('Projet introuvable');
  if (
    req.user?.role === 'designer' &&
    !project.assignedDesigners.some((d) => String(d._id) === req.user?.sub)
  ) {
    throw badRequest('Ce projet ne vous est pas assigne');
  }
  res.json({ project: serialize(project) });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({ ...req.body, createdBy: req.user?.sub });
  if (project.location?.lat != null && project.location?.lng != null) {
    await Location.create({ project: project._id, ...project.location });
  }
  res.status(201).json({ project: serialize(project) });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('assignedDesigners', 'name email title');
  if (!project) throw notFound('Projet introuvable');

  if (req.body.location) {
    await Location.findOneAndUpdate({ project: project._id }, { ...req.body.location }, { upsert: true });
  }
  res.json({ project: serialize(project) });
});

export const publishProject = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const update = { status };
  if (status === 'PUBLISHED') update.publishedAt = new Date();
  const project = await Project.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!project) throw notFound('Projet introuvable');
  res.json({ project: serialize(project) });
});

const CHILD_MODELS = [
  Amenity,
  Annotation,
  Comment,
  Document,
  Gallery,
  Interior,
  Location,
  Model3D,
  Technology,
  VirtualTour,
];

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw notFound('Projet introuvable');

  const designs = await Design.find({ project: project._id });
  const designIds = designs.map((d) => d._id);
  const models = await Model3D.find({ project: project._id });
  const docs = await Document.find({ project: project._id });

  const mediaKeys = [];
  if (project.mainImage?.key) mediaKeys.push(project.mainImage.key);
  for (const m of models) if (m.file.key) mediaKeys.push(m.file.key);
  for (const d of docs) if (d.fileKey) mediaKeys.push(d.fileKey);

  for (const key of mediaKeys) {
    await storage.remove(key).catch(() => undefined);
  }

  await Promise.allSettled([
    ...CHILD_MODELS.map((M) => M.deleteMany({ project: project._id })),
    DesignVersion.deleteMany({ design: { $in: designIds } }),
    Comment.deleteMany({ design: { $in: designIds } }),
  ]);
  await Design.deleteMany({ project: project._id });
  await Project.findByIdAndDelete(project._id);
  res.json({ ok: true });
});

export const projectDashboard = asyncHandler(async (_req, res) => {
  const [totalProjects, projectsInProgress, published, draft, designsToReview, modelsCount, activeUsers] =
    await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: 'IN_PROGRESS' }),
      Project.countDocuments({ status: 'PUBLISHED' }),
      Project.countDocuments({ status: 'DRAFT' }),
      Design.countDocuments({ status: 'REVIEW' }),
      Model3D.countDocuments(),
      User.countDocuments({ active: true }),
    ]);

  const recent = await Project.find().sort({ updatedAt: -1 }).limit(6).select('title status category updatedAt');

  res.json({
    stats: {
      totalProjects,
      projectsInProgress,
      published,
      draft,
      designsToReview,
      modelsCount,
      activeUsers,
    },
    recent: recent.map(serialize),
  });
});

export const listPublishedProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find({ status: 'PUBLISHED' })
    .sort({ publishedAt: -1 })
    .select('-assignedDesigners');
  res.json({ items: projects.map(serialize), total: projects.length });
});

export const getPublishedProjectBySlug = asyncHandler(async (req, res) => {
  const slugParam = String(req.params.slug).toLowerCase();
  const project = await Project.findOne({ slug: slugParam, status: 'PUBLISHED' }).select('-assignedDesigners');
  if (!project) throw notFound('Projet public introuvable');

  project.viewCount = (project.viewCount ?? 0) + 1;
  await project.save();

  const activeDesigns = await Design.find({ project: project._id, status: { $ne: 'ARCHIVED' } }).lean();
  const designs = await Promise.all(
    activeDesigns.map(async (design) => {
      const versions = await DesignVersion.find({ design: design._id })
        .sort({ versionNumber: -1 })
        .lean();
      return {
        ...design,
        id: design._id.toString(),
        versions: versions.map((v) => ({ ...v, id: v._id.toString() })),
      };
    }),
  );

  const [galleries, interiors, tours, technologies, amenities, location, documents, models] =
    await Promise.all([
      Gallery.find({ project: project._id }).lean(),
      Interior.find({ project: project._id }).sort({ order: 1 }).lean(),
      VirtualTour.find({ project: project._id }).lean(),
      Technology.find({ project: project._id }).lean(),
      Amenity.find({ project: project._id }).sort({ distanceMeters: 1 }).lean(),
      Location.findOne({ project: project._id }).lean(),
      Document.find({ project: project._id, visibility: 'PUBLIC' }).lean(),
      Model3D.find({ project: project._id }).lean(),
    ]);

  res.json({
    project: {
      ...serialize(project),
      designs,
      models,
      galleries,
      interiors,
      tours,
      technologies,
      amenities,
      location,
      documents,
    },
  });
});