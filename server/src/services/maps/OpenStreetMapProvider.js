export class OpenStreetMapProvider {
  name = 'openstreetmap';

  isConfigured() {
    return true;
  }

  staticUrl() {
    return null;
  }

  // `_zoom` est ignore : le cadrage vient du bbox calcule ci-dessous. Le
  // parametre reste dans la signature pour rester interchangeable avec
  // MapboxProvider.embedUrl, qui l'utilise reellement.
  embedUrl(lat, lng, _zoom = 14) {
    const bbox = `${lng - 0.02},${lat - 0.01},${lng + 0.02},${lat + 0.01}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  }

  async geocodeAddress(query) {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
      { headers: { 'User-Agent': 'bloomworks/0.1' } },
    );
    if (!res.ok) return null;
    const rows = await res.json();
    const row = rows[0];
    if (!row) return null;
    return { lat: Number(row.lat), lng: Number(row.lon) };
  }
}