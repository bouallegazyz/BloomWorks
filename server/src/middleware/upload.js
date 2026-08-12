import multer from 'multer';
import { badRequest } from '../utils/ApiError.js';

const MIME_ALLOWED = {
  image: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml'],
  video: ['video/mp4', 'video/webm'],
  model: ['model/gltf-binary', 'model/gltf+json'],
  plan: ['application/pdf', 'image/png', 'image/jpeg', 'image/svg+xml'],
  document: [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/zip',
    'application/octet-stream',
  ],
};

export const MAX_FILE_SIZE = 500 * 1024 * 1024;

const FILE_EXT_RE = /\.(pdf|docx|xlsx|dwg|zip|glb|gltf|obj|fbx)$/i;

// Extensions acceptables par scope quand le navigateur n'annonce pas de type
// precis. Windows n'associe aucun MIME a .glb / .gltf / .dwg : Chrome envoie
// alors application/octet-stream, ce qui faisait rejeter tout modele 3D.
const EXT_BY_SCOPE = {
  model: /\.(glb|gltf)$/i,
  plan: /\.(pdf|png|jpe?g|svg)$/i,
  document: FILE_EXT_RE,
  image: /\.(png|jpe?g|webp|gif|avif|svg)$/i,
  video: /\.(mp4|webm)$/i,
};

const GENERIC_MIME = new Set(['application/octet-stream', 'binary/octet-stream', '']);

export function scopeUpload(scope) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    fileFilter: (_req, file, cb) => {
      const allowed = MIME_ALLOWED[scope] ?? [];
      const name = file.originalname ?? '';
      const ok =
        allowed.includes('*') ||
        allowed.includes(file.mimetype) ||
        // Type generique : on se rabat sur l'extension attendue pour ce scope.
        (GENERIC_MIME.has(file.mimetype) && Boolean(EXT_BY_SCOPE[scope]?.test(name))) ||
        (scope === 'document' && FILE_EXT_RE.test(name));

      // multer attend cb(erreur, accepte) : `cb(null)` laissait `accepte`
      // indefini, donc faux — tous les fichiers etaient silencieusement ignores.
      if (!ok) {
        cb(badRequest(`Type de fichier non autorise pour le scope "${scope}"`));
        return;
      }
      cb(null, true);
    },
  }).single('file');
}