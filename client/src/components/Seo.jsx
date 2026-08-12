import { useEffect } from 'react';

function upsertMeta(attr, key, content, name = false) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute(name ? 'name' : 'property', key);
  el.setAttribute('content', content);
}

export default function Seo({ title, description, image, path = '/', robots = 'index,follow' }) {
  useEffect(() => {
    const base = 'Bloomworks';
    document.title = title ? `${title} — ${base}` : `${base} — Projets urbains & immobiliers`;
    upsertMeta('name', 'description', description ?? '');
    if (image) upsertMeta('property', 'og:image', image, false);
    upsertMeta('property', 'og:title', title ?? base, false);
    upsertMeta('property', 'og:description', description ?? '', false);
    upsertMeta('property', 'og:url', `${window.location.origin}${path}`, false);
    upsertMeta('property', 'og:type', 'website', false);
    upsertMeta('name', 'twitter:card', 'summary_large_image', true);
    upsertMeta('name', 'robots', robots, true);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${path}`);
  }, [title, description, image, path, robots]);

  return null;
}