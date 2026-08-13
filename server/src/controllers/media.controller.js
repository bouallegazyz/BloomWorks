import { extname } from 'node:path';
import { nanoid } from 'nanoid';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest } from '../utils/ApiError.js';
import { scopeUpload } from '../middleware/upload.js';
import { storage } from '../storage/index.js';
import { sanitizeFileKey } from '../utils/slug.js';
import { MEDIA_SCOPES } from '../types/index.js';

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

/** Extension jugee sure : un point, puis 1 a 8 caracteres alphanumeriques. */
const SAFE_EXT_RE = /^\.[a-z0-9]{1,8}$/;

/**
 * Forme exacte produite par `storage.keyFor(projectSlug, scope, nom)` : un slug
 * assaini, un scope connu, puis un identifiant nanoid et son extension. Tout ce
 * qui s'en ecarte est refuse — voir `deleteMedia`.
 */
const KEY_RE = new RegExp(
  `^[a-z0-9-]{1,120}/(?:${MEDIA_SCOPES.join('|')})/[A-Za-z0-9_-]{1,64}(?:\\.[a-z0-9]{1,8})?$`,
);

/**
 * Extension du fichier stocke.
 *
 * Le nom d'origine vient du client : `extname()` seul recopiait n'importe quoi
 * dans la cle (`.php`, `.aspx`, voire des caracteres de balisage). On ne garde
 * donc le suffixe que s'il a une forme anodine, sinon on retombe sur le type
 * MIME, deja filtre par `scopeUpload`.
 */
function guessExtension(file) {
  const fromName = extname(file.originalname ?? '').toLowerCase();
  if (SAFE_EXT_RE.test(fromName)) return fromName;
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

  // La cle etait transmise telle quelle a la couche de stockage : n'importe
  // quel compte designer pouvait viser un fichier arbitraire. On n'accepte
  // desormais que la forme exacte generee a l'upload.
  if (typeof key !== 'string' || !KEY_RE.test(key)) {
    throw badRequest('Cle de fichier invalide');
  }

  await storage.remove(key);
  res.json({ ok: true });
});
