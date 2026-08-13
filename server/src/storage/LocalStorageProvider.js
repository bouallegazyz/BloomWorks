import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { env } from '../config/env.js';

export class LocalStorageProvider {
  kind = 'local';

  constructor(root = env.uploadDir) {
    this.root = resolve(root);
  }

  keyFor(...parts) {
    return parts.filter(Boolean).map(String).join('/');
  }

  /**
   * Chemin absolu correspondant a une cle, garanti a l'interieur de la racine.
   *
   * La version precedente comparait avec `startsWith(this.root)`, un test de
   * prefixe de chaine : avec une racine `/srv/uploads`, la cle
   * `../uploads-evil/x` resout vers `/srv/uploads-evil/x`, qui commence bien par
   * `/srv/uploads` et passait donc le controle. On raisonne desormais en
   * segments de chemin via `relative()`, seule comparaison fiable.
   */
  absolute(key) {
    const candidate = String(key);
    // Une cle absolue (`/etc/passwd`, `C:\...`, `\\serveur\partage`) ignorerait
    // simplement la racine lors du join.
    if (isAbsolute(candidate) || candidate.startsWith('\\\\')) {
      throw new Error('Chemin de stockage invalide');
    }

    const abs = resolve(join(this.root, candidate));
    const rel = relative(this.root, abs);
    // Hors racine si le chemin relatif remonte (`..`) ou redevient absolu.
    if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) {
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
    const publicBase = env.publicBaseUrl?.replace(/\/$/, '') ?? '';
    return `${publicBase}/media/${key.split('/').map(encodeURIComponent).join('/')}`;
  }
}
