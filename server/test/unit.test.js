import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { applyTestEnv } from './helpers/app.js';

applyTestEnv();

const { validateEnv } = await import('../src/config/env.js');
const { LocalStorageProvider } = await import('../src/storage/LocalStorageProvider.js');
const { createLogger } = await import('../src/utils/logger.js');
const { redactUri } = await import('../src/utils/redact.js');

/** Configuration minimale valide, surchargee cas par cas. */
const baseConfig = (overrides = {}) => ({
  isProduction: true,
  jwtSecret: 'a'.repeat(32),
  storageProvider: 'local',
  corsOrigins: ['https://bloomworks.test'],
  publicBaseUrl: 'https://bloomworks.test',
  map: { provider: 'openstreetmap', apiKey: '' },
  s3: {},
  cloudinary: {},
  ...overrides,
});

describe('validateEnv', () => {
  it('accepte une configuration de production complete', () => {
    const { fatal } = validateEnv(baseConfig());
    assert.deepEqual(fatal, []);
  });

  it('bloque le demarrage en production sans JWT_SECRET', () => {
    const { fatal } = validateEnv(baseConfig({ jwtSecret: '' }));
    assert.equal(fatal.length, 1);
    assert.match(fatal[0], /JWT_SECRET/);
  });

  it('bloque un JWT_SECRET trop court', () => {
    const { fatal } = validateEnv(baseConfig({ jwtSecret: 'trop-court' }));
    assert.match(fatal[0], /32 minimum/);
  });

  it('tolere un secret absent hors production', () => {
    // Un `npm run dev` sur une machine neuve ne doit pas echouer au boot.
    const { fatal, warn } = validateEnv(baseConfig({ isProduction: false, jwtSecret: '' }));
    assert.deepEqual(fatal, []);
    assert.equal(warn.length, 1);
  });

  it('refuse une liste d origines CORS vide', () => {
    // Une liste vide ferait retomber le middleware sur `origin: true`.
    const { fatal } = validateEnv(baseConfig({ corsOrigins: [] }));
    assert.match(fatal.join(' '), /CLIENT_URL/);
  });

  it('exige les identifiants S3 quand ce provider est choisi', () => {
    const { fatal } = validateEnv(baseConfig({ storageProvider: 's3' }));
    assert.equal(fatal.length, 3);
    assert.match(fatal.join(' '), /S3_BUCKET/);
    assert.match(fatal.join(' '), /S3_ACCESS_KEY_ID/);
    assert.match(fatal.join(' '), /S3_SECRET_ACCESS_KEY/);
  });

  it('exige une cle API pour Mapbox', () => {
    const { fatal } = validateEnv(baseConfig({ map: { provider: 'mapbox', apiKey: '' } }));
    assert.match(fatal.join(' '), /MAP_API_KEY/);
  });

  it('refuse un provider de stockage inconnu', () => {
    const { fatal } = validateEnv(baseConfig({ storageProvider: 'ftp' }));
    assert.match(fatal.join(' '), /STORAGE_PROVIDER/);
  });
});

describe('LocalStorageProvider — confinement des chemins', () => {
  let root;
  let storage;

  before(async () => {
    root = await mkdtemp(join(tmpdir(), 'bloomworks-'));
    storage = new LocalStorageProvider(root);
  });

  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('accepte une cle normale', () => {
    const abs = storage.absolute('villa/image/abc.jpg');
    assert.ok(abs.startsWith(root));
  });

  it('refuse une remontee de repertoire', () => {
    assert.throws(() => storage.absolute('../../etc/passwd'), /invalide/);
  });

  it('refuse un repertoire frere partageant le prefixe', () => {
    // Regression : le controle par `startsWith` laissait passer ce cas, car
    // "<root>-evil" commence bien par "<root>".
    assert.throws(() => storage.absolute('../bloomworks-evil/x.jpg'), /invalide/);
  });

  it('refuse une cle absolue', () => {
    assert.throws(() => storage.absolute('/etc/passwd'), /invalide/);
  });

  it('refuse un chemin UNC', () => {
    assert.throws(() => storage.absolute('\\\\serveur\\partage\\x'), /invalide/);
  });

  it('ecrit et supprime reellement un fichier', async () => {
    await storage.put({ buffer: Buffer.from('contenu'), key: 'projet/image/a.jpg' });
    assert.deepEqual(await readdir(join(root, 'projet', 'image')), ['a.jpg']);

    await storage.remove('projet/image/a.jpg');
    assert.deepEqual(await readdir(join(root, 'projet', 'image')), []);
  });

  it('ne supprime pas un fichier hors racine', async () => {
    const outside = join(dirname(root), 'cible-externe.txt');
    await writeFile(outside, 'ne doit pas disparaitre');

    await assert.rejects(() => storage.remove('../cible-externe.txt'), /invalide/);
    await rm(outside, { force: true });
  });
});

describe('logger', () => {
  /** Collecte les lignes NDJSON emises, sans toucher stdout. */
  const sink = () => {
    const lines = [];
    return { lines, write: (line) => lines.push(JSON.parse(line)) };
  };

  it('emet une ligne JSON horodatee', () => {
    const stream = sink();
    createLogger({ level: 'info', stream }).info('bonjour', { reqId: 'abc' });

    assert.equal(stream.lines.length, 1);
    assert.equal(stream.lines[0].msg, 'bonjour');
    assert.equal(stream.lines[0].reqId, 'abc');
    assert.match(stream.lines[0].ts, /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
  });

  it('masque les champs sensibles', () => {
    const stream = sink();
    createLogger({ level: 'info', stream }).info('login', {
      password: 'motdepasse',
      authorization: 'Bearer xyz',
      nested: { refreshToken: 'jeton' },
    });

    const [entry] = stream.lines;
    assert.equal(entry.password, '***');
    assert.equal(entry.authorization, '***');
    assert.equal(entry.nested.refreshToken, '***');
  });

  it('respecte le seuil de niveau', () => {
    const stream = sink();
    const log = createLogger({ level: 'warn', stream });
    log.debug('ignore');
    log.info('ignore aussi');
    log.warn('retenu');

    assert.equal(stream.lines.length, 1);
    assert.equal(stream.lines[0].msg, 'retenu');
  });

  it('serialise une Error au lieu de produire un objet vide', () => {
    const stream = sink();
    createLogger({ level: 'error', stream }).error('echec', { err: new TypeError('casse') });

    const { err } = stream.lines[0];
    assert.equal(err.name, 'TypeError');
    assert.equal(err.message, 'casse');
  });

  it('omet la stack quand includeStack est faux', () => {
    const stream = sink();
    createLogger({ level: 'error', includeStack: false, stream }).error('echec', {
      err: new Error('boum'),
    });

    assert.equal(stream.lines[0].err.stack, undefined);
  });
});

describe('redactUri', () => {
  it('masque le mot de passe et la query string', () => {
    const out = redactUri('mongodb+srv://user:s3cret@cluster.mongodb.net/bloom?retryWrites=true');
    assert.equal(out, 'mongodb+srv://user:***@cluster.mongodb.net/bloom');
  });

  it('laisse intacte une URI sans identifiants', () => {
    const uri = 'mongodb://127.0.0.1:27017/bloomworks';
    assert.equal(redactUri(uri), uri);
  });
});
