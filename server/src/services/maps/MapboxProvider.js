import { env } from '../../config/env.js';

export class MapboxProvider {
  name = 'mapbox';

  isConfigured() {
    return Boolean(env.map.apiKey);
  }

  // `zoom` reste accepte pour ne casser aucun appelant, mais l'URL statique
  // laisse Mapbox cadrer via `/auto/` : la valeur n'est donc jamais lue.
  staticUrl({ lat, lng, zoom: _zoom = 14, width = 1200, height = 630, markers = [] }) {
    if (!this.isConfigured()) return null;
    const markerGeoms = markers.length
      ? markers.map((m) => `pin-s+ff0000(${m.lng},${m.lat})`).join(',')
      : `pin-s+ff0000(${lng},${lat})`;
    return `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/${markerGeoms}/auto/${width}x${height}?access_token=${env.map.apiKey}`;
  }

  embedUrl(lat, lng, zoom = 14) {
    if (!this.isConfigured()) {
      return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.02},${lat - 0.01},${lng + 0.02},${lat + 0.01}&layer=mapnik&marker=${lat},${lng}`;
    }
    return `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/${lng},${lat},${zoom},0/800x600?access_token=${env.map.apiKey}`;
  }

  async geocodeAddress(query) {
    if (!this.isConfigured()) return null;
    const res = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${env.map.apiKey}&limit=1`,
    );
    if (!res.ok) return null;
    const data = await res.json();
    const feature = data.features?.[0];
    if (!feature?.center) return null;
    return { lng: feature.center[0] ?? 0, lat: feature.center[1] ?? 0 };
  }
}