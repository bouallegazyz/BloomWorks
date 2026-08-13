import { env } from '../config/env.js';

/**
 * Journalisation structuree, sans dependance externe.
 *
 * Une ligne JSON par evenement : exploitable par un agregateur (Loki,
 * CloudWatch, Datadog) sans parseur maison, et toujours grep-able en local. Les
 * `console.log` disperses dans le serveur ne portaient ni horodatage, ni niveau,
 * ni contexte de requete, ce qui rend un incident de production difficile a
 * reconstituer.
 */

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };

const DEFAULT_LEVEL = 'info';

/** Cles dont la valeur ne doit jamais atterrir dans un log. */
const REDACTED_KEYS = new Set([
  'password',
  'passwordhash',
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'cookie',
  'secret',
  'apikey',
  'secretaccesskey',
  'jwtsecret',
]);

function scrub(value, depth = 0) {
  if (depth > 4 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => scrub(item, depth + 1));

  const out = {};
  for (const [key, val] of Object.entries(value)) {
    out[key] = REDACTED_KEYS.has(key.toLowerCase()) ? '***' : scrub(val, depth + 1);
  }
  return out;
}

/**
 * Une Error ne se serialise pas en JSON (`{}` en sortie) : on extrait
 * explicitement les champs utiles, et la stack uniquement hors production.
 */
function serializeError(err, includeStack) {
  if (!(err instanceof Error)) return err;
  return {
    name: err.name,
    message: err.message,
    ...(err.status ? { status: err.status } : {}),
    ...(err.code ? { code: err.code } : {}),
    ...(includeStack && err.stack ? { stack: err.stack } : {}),
  };
}

export function createLogger({ level = DEFAULT_LEVEL, includeStack = true, stream } = {}) {
  const threshold = LEVELS[level] ?? LEVELS[DEFAULT_LEVEL];

  const write = (levelName, msg, context) => {
    if (LEVELS[levelName] < threshold) return;

    const entry = { ts: new Date().toISOString(), level: levelName, msg: String(msg) };
    if (context && typeof context === 'object') {
      const { err, ...rest } = context;
      Object.assign(entry, scrub(rest));
      if (err !== undefined) entry.err = serializeError(err, includeStack);
    }

    const line = `${JSON.stringify(entry)}\n`;
    if (stream) {
      stream.write(line);
      return;
    }
    // stderr pour warn/error afin que les orchestrateurs qui separent les flux
    // (Docker, systemd, PM2) classent correctement les incidents.
    process[levelName === 'error' || levelName === 'warn' ? 'stderr' : 'stdout'].write(line);
  };

  const base = {
    level,
    debug: (msg, context) => write('debug', msg, context),
    info: (msg, context) => write('info', msg, context),
    warn: (msg, context) => write('warn', msg, context),
    error: (msg, context) => write('error', msg, context),
  };

  /** Logger enfant : ajoute un contexte fixe (reqId, module...) a chaque ligne. */
  base.child = (bindings) => ({
    level,
    debug: (msg, ctx) => base.debug(msg, { ...bindings, ...ctx }),
    info: (msg, ctx) => base.info(msg, { ...bindings, ...ctx }),
    warn: (msg, ctx) => base.warn(msg, { ...bindings, ...ctx }),
    error: (msg, ctx) => base.error(msg, { ...bindings, ...ctx }),
    child: (extra) => base.child({ ...bindings, ...extra }),
  });

  return base;
}

/**
 * Instance partagee par le serveur. Les stacks sont omises en production :
 * elles exposent l'arborescence du deploiement dans les journaux.
 */
export const logger = createLogger({
  level: env.logLevel,
  includeStack: !env.isProduction,
});
