import { extname } from 'node:path';
import { nanoid } from 'nanoid';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest } from '../utils/ApiError.js';
import { scopeUpload } from '../middleware/upload.js';
import { storage } from '../storage/index.js';
import { sanitizeFileKey } from '../utils/slug.js';

const MIME_EXT = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'model/gltf-binary': '.glb',
  'model/gltf+json': '.gltf',
  'application/pdf': '.pdf',
};

function guessExtension(file) {
  const fromName = extname(file.originalname ?? '').toLowerCase();
  if (fromName) return fromName;
  return MIME_EXT[file.mimetype] ?? '';
}

export const uploadMedia = (scope) => [
  scopeUpload(scope),
  asyncHandler(async (req, res) => {
    if (!req.file) throw badRequest('Aucun fichier recu');
    const projectSlug = sanitizeFileKey(req.body.projectSlug || 'general');
    const id = nanoid(14);
    const key = storage.keyFor(projectSlug, scope, `${id}${guessExtension(req.file)}`);
    const result = await storage.put({ buffer: req.file.buffer, key, mime: req.file.mimetype });
    const url = result.url || (await storage.getUrl(result.key));
    res.status(201).json({
      media: {
        key: result.key,
        url,
        name: req.file.originalname,
        mime: req.file.mimetype,
        size: req.file.size,
        scope,
      },
    });
  }),
];

export const deleteMedia = asyncHandler(async (req, res) => {
  // `req.body ?? req.query` ne basculait jamais sur la query : express.json()
  // laisse un objet vide (non nul) quand la requete n'a pas de corps.
  const key = req.body?.key ?? req.query?.key;
  if (!key) throw badRequest('Cle de fichier manquante');
  await storage.remove(String(key));
  res.json({ ok: true });
});