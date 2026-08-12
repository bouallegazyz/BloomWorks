export function isImage(mime = '') {
  return mime.startsWith('image/');
}

export function isVideo(mime = '') {
  return mime.startsWith('video/');
}

export function isModel(mime = '', name = '') {
  return /\.(glb|gltf)$/i.test(name) || mime.includes('gltf');
}

export function isPdf(mime = '', name = '') {
  return mime === 'application/pdf' || /\.pdf$/i.test(name);
}

export function formatBytes(bytes = 0) {
  if (!bytes) return '';
  const units = ['o', 'Ko', 'Mo', 'Go'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export const CATEGORY_LABELS = {
  URBAIN: 'Urbain',
  IMMOBILIER: 'Immobilier',
  MIXTE: 'Mixte',
};

export const PROJECT_STATUSES = ['DRAFT', 'IN_PROGRESS', 'REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED'];

export const STATUS_LABELS = {
  DRAFT: 'Brouillon',
  IN_PROGRESS: 'En cours',
  REVIEW: 'En revue',
  APPROVED: 'Approuvé',
  PUBLISHED: 'Publié',
  ARCHIVED: 'Archivé',
};

export const DESIGN_TYPE_LABELS = {
  MASTERPLAN: 'Plan masse',
  BUILDING: 'Bâtiment',
  VILLA: 'Villa',
  APARTMENT: 'Appartement',
  INTERIOR: 'Intérieur',
  LANDSCAPE: 'Paysage',
  OTHER: 'Autre',
};

export const VERSION_STATUS_LABELS = {
  DRAFT: 'Brouillon',
  IN_REVIEW: 'En revue',
  CHANGES_REQUESTED: 'Modifications demandées',
  APPROVED: 'Approuvée',
  ARCHIVED: 'Archivée',
};

export const TOUR_TYPE_LABELS = {
  EXTERNAL: 'URL externe',
  PANORAMA: 'Panorama 360°',
  IFRAME: 'Intégration iframe',
};

export const VISIBILITY_LABELS = {
  PUBLIC: 'Public',
  PRIVATE: 'Privé',
  ADMIN_ONLY: 'Admin uniquement',
  DESIGNER_ONLY: 'Designer uniquement',
};

export function formatDistanceMeters(m) {
  if (m == null) return '';
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}