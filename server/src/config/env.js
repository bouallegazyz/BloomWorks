import 'dotenv/config';

const STORAGE_PROVIDERS = ['local', 's3', 'cloudinary'];
const MAP_PROVIDERS = ['openstreetmap', 'mapbox'];

/** Longueur minimale acceptee pour JWT_SECRET (256 bits en hexadecimal). */
const MIN_JWT_SECRET_LENGTH = 32;

const raw = (name, fallback = '') => process.env[name] ?? fallback;

const toEnvName = (key) => key.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase();

function toPort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT invalide : "${value}" (entier attendu entre 1 et 65535)`);
  }
  return port;
}

function toOrigins(value) {
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const nodeEnv = raw('NODE_ENV', 'development');
const isProduction = nodeEnv === 'production';
const clientUrl = raw('CLIENT_URL', 'http://localhost:5173');

export const env = {
  nodeEnv,
  isProduction,
  port: toPort(raw('PORT', '4000')),
  mongoUri: raw('MONGODB_URI') || raw('MONGO_URI') || 'mongodb://127.0.0.1:27017/bloomworks',
  jwtSecret: raw('JWT_SECRET'),
  jwtAccessExpiresIn: raw('JWT_ACCESS_EXPIRES_IN', '15m'),
  jwtRefreshExpiresIn: raw('JWT_REFRESH_EXPIRES_IN', '30d'),
  clientUrl,
  corsOrigins: toOrigins(clientUrl),
  storageProvider: raw('STORAGE_PROVIDER', 'local'),
  uploadDir: raw('UPLOAD_DIR', 'uploads'),
  publicBaseUrl: raw('PUBLIC_BASE_URL'),
  logLevel: raw('LOG_LEVEL', isProduction ? 'info' : 'debug'),
  map: {
    provider: raw('MAP_PROVIDER', 'openstreetmap'),
    apiKey: raw('MAP_API_KEY'),
  },
  s3: {
    region: raw('S3_REGION', 'us-east-1'),
    bucket: raw('S3_BUCKET'),
    accessKeyId: raw('S3_ACCESS_KEY_ID'),
    secretAccessKey: raw('S3_SECRET_ACCESS_KEY'),
    endpoint: raw('S3_ENDPOINT'),
    forcePathStyle: raw('S3_FORCE_PATH_STYLE') === 'true',
    publicUrl: raw('S3_PUBLIC_URL'),
  },
  cloudinary: {
    cloudName: raw('CLOUDINARY_CLOUD_NAME'),
    apiKey: raw('CLOUDINARY_API_KEY'),
    apiSecret: raw('CLOUDINARY_API_SECRET'),
    folder: raw('CLOUDINARY_FOLDER', 'bloomworks'),
  },
};

/**
 * Verifie la configuration et renvoie les problemes detectes.
 *
 * Ce qui rend le service inexploitable ou non sur est fatal en production ;
 * en developpement les memes points restent de simples avertissements pour ne
 * pas bloquer un `npm run dev` sur une machine neuve.
 */
export function validateEnv(config = env) {
  const fatal = [];
  const warn = [];
  const severe = (message) => (config.isProduction ? fatal : warn).push(message);

  if (!config.jwtSecret) {
    // Sans secret, signAccessToken() jette a la premiere connexion : le service
    // demarre mais aucune authentification n'est possible.
    severe('JWT_SECRET est vide : aucune authentification ne fonctionnera.');
  } else if (config.jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    severe(
      `JWT_SECRET fait ${config.jwtSecret.length} caracteres, ${MIN_JWT_SECRET_LENGTH} minimum attendus.`,
    );
  }

  if (!STORAGE_PROVIDERS.includes(config.storageProvider)) {
    fatal.push(
      `STORAGE_PROVIDER "${config.storageProvider}" inconnu (attendu : ${STORAGE_PROVIDERS.join(', ')}).`,
    );
  }

  if (!MAP_PROVIDERS.includes(config.map.provider)) {
    fatal.push(
      `MAP_PROVIDER "${config.map.provider}" inconnu (attendu : ${MAP_PROVIDERS.join(', ')}).`,
    );
  }

  if (config.map.provider === 'mapbox' && !config.map.apiKey) {
    fatal.push('MAP_PROVIDER=mapbox exige MAP_API_KEY.');
  }

  if (config.storageProvider === 's3') {
    for (const key of ['bucket', 'accessKeyId', 'secretAccessKey']) {
      if (!config.s3[key]) fatal.push(`STORAGE_PROVIDER=s3 exige S3_${toEnvName(key)}.`);
    }
  }

  if (config.storageProvider === 'cloudinary') {
    for (const key of ['cloudName', 'apiKey', 'apiSecret']) {
      if (!config.cloudinary[key]) {
        fatal.push(`STORAGE_PROVIDER=cloudinary exige CLOUDINARY_${toEnvName(key)}.`);
      }
    }
  }

  if (!config.corsOrigins.length) {
    // Une liste vide fait retomber le middleware CORS sur `origin: true`, qui
    // reflete n'importe quelle origine — avec credentials: true, c'est ouvert.
    fatal.push('CLIENT_URL est vide : les origines CORS autorisees seraient illimitees.');
  }

  if (config.isProduction) {
    const insecure = config.corsOrigins.filter((origin) => origin.startsWith('http://'));
    if (insecure.length) warn.push(`Origines CORS en clair : ${insecure.join(', ')}.`);
    if (!config.publicBaseUrl) {
      warn.push('PUBLIC_BASE_URL absent : sitemap et robots.txt seront relatifs.');
    }
  }

  return { fatal, warn };
}

/**
 * Applique `validateEnv` au demarrage : journalise les avertissements et
 * interrompt le boot si un probleme fatal est detecte. Mieux vaut ne pas
 * demarrer du tout que servir du trafic avec une configuration non sure.
 */
export function assertEnv(config = env, logger = console) {
  const { fatal, warn } = validateEnv(config);
  for (const message of warn) logger.warn(`[config] ${message}`);
  if (fatal.length) {
    throw new Error(`Configuration invalide :\n  - ${fatal.join('\n  - ')}`);
  }
}
