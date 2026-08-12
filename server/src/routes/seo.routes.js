import { Router } from 'express';
import { Project } from '../models/index.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const seoRouter = Router();

const baseUrl = () =>
  env.publicBaseUrl ||
  (env.nodeEnv === 'production' ? `https://${env.clientUrl}` : env.clientUrl.split(',')[0]);

function esc(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

seoRouter.get('/robots.txt', (_req, res) => {
  const url = baseUrl();
  res.type('text/plain').send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /connexion

Sitemap: ${url}/sitemap.xml
`);
});

seoRouter.get(
  '/sitemap.xml',
  asyncHandler(async (_req, res) => {
    const projects = await Project.find({ status: 'PUBLISHED' })
      .select('slug title updatedAt')
      .sort({ publishedAt: -1 })
      .lean();

    const url = baseUrl();
    const today = new Date().toISOString().slice(0, 10);

    const urls = [
      `<url><loc>${url}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
      `<url><loc>${url}/apropos</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
    ];

    for (const p of projects) {
      urls.push(
        `<url><loc>${url}/projets/${esc(p.slug)}</loc><lastmod>${(p.updatedAt ?? new Date())
          .toISOString()
          .slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>`,
      );
    }

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`,
      );
  }),
);