import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, resolve } from 'node:path';
import { env } from '../config/env.js';

export class LocalStorageProvider {
  kind = 'local';

  constructor(root = env.uploadDir) {
    this.root = resolve(root);
  }

  keyFor(...parts) {
    return parts.filter(Boolean).map(String).join('/');
  }

  absolute(key) {
    const abs = normalize(join(this.root, key));
    if (!abs.startsWith(normalize(this.root))) {
      throw new Error('Chemin de stockage invalide');
    }
    return abs;
  }

  async put({ buffer, key }) {
    const abs = this.absolute(key);
    await mkdir(dirname(abs), { recursive: true });
    await writeFile(abs, buffer);
    return { key };
  }

  async remove(key) {
    await rm(this.absolute(key), { force: true });
  }

  async getUrl(key) {
    const publicBase = env.publicBaseUrl?.replace(/\/$/, '');
    return `${publicBase}/media/${key.split('/').map(encodeURIComponent).join('/')}`;
  }
}