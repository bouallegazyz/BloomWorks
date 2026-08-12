import { MapboxProvider } from './MapboxProvider.js';
import { OpenStreetMapProvider } from './OpenStreetMapProvider.js';
import { env } from '../../config/env.js';

export function createMapProvider() {
  switch (env.map.provider) {
    case 'mapbox':
      return new MapboxProvider();
    case 'google':
    case 'openstreetmap':
    default:
      return new OpenStreetMapProvider();
  }
}

export const maps = createMapProvider();