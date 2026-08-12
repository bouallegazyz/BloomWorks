import slugify from 'slugify';

export function slug(value) {
  const base = slugify(value, { lower: true, strict: true, trim: true }) || 'element';
  return `${base}-${Math.random().toString(36).slice(2, 7)}`;
}

export function sanitizeFileKey(value) {
  return value.toLowerCase().replace(/[^a-z0-9-]/g, '-');
}