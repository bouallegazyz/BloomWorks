import { User } from '../models/index.js';
import { hashPassword } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, notFound } from '../utils/ApiError.js';
import { ROLES } from '../types/index.js';

/** Neutralise les metacaracteres d'une recherche utilisateur avant $regex. */
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const stripHash = (user) => {
  const obj = user.toObject ? user.toObject() : user;
  // `_passwordHash` n'est jamais lu : la destructuration sert uniquement a
  // ecarter le hash de l'objet renvoye au client.
  const { passwordHash: _passwordHash, ...rest } = obj;
  return { ...rest, id: obj._id.toString() };
};

export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));
  const q = typeof req.query.search === 'string' ? req.query.search : '';
  const role = typeof req.query.role === 'string' ? req.query.role : undefined;

  const filter = {};
  if (q) {
    // `q` etait injecte tel quel dans $regex : une recherche comme "(a+)+$"
    // suffit a bloquer la boucle d'evenements du serveur entier (ReDoS). On
    // echappe les metacaracteres pour ne chercher qu'un libelle litteral.
    const needle = escapeRegex(q);
    filter.$or = [
      { name: { $regex: needle, $options: 'i' } },
      { email: { $regex: needle, $options: 'i' } },
    ];
  }
  if (role && ROLES.includes(role)) filter.role = role;

  const total = await User.countDocuments(filter);
  const items = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  res.json({
    items: items.map((u) => ({ ...u, id: u._id.toString(), passwordHash: undefined })),
    total,
    page,
    pages: Math.ceil(total / limit),
    limit,
  });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'designer', title } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw badRequest('Un compte existe deja avec cet email');

  const user = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    role: ROLES.includes(role) ? role : 'designer',
    title: title ?? '',
  });
  res.status(201).json({ user: stripHash(user) });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw notFound('Utilisateur introuvable');
  const { name, title, role, active, avatar } = req.body;
  if (name !== undefined) user.name = name;
  if (title !== undefined) user.title = title;
  if (role !== undefined && ROLES.includes(role)) user.role = role;
  if (active !== undefined) user.active = active;
  if (avatar !== undefined) user.avatar = avatar;
  await user.save();
  res.json({ user: stripHash(user) });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (req.user?.sub === req.params.id) throw badRequest('Impossible de supprimer son propre compte');
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw notFound('Utilisateur introuvable');
  res.json({ ok: true });
});