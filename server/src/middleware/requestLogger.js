import { randomUUID } from 'node:crypto';
import { logger } from '../utils/logger.js';

/** En-tete standard de correlation, respecte si un proxy amont l'a deja pose. */
const HEADER = 'x-request-id';

/**
 * Un identifiant par requete, propage au client et a chaque ligne de log.
 *
 * Sans lui, les lignes d'une meme requete sont impossibles a relier entre elles
 * dans un agregateur, et un utilisateur qui signale une erreur n'a aucune
 * reference a fournir au support.
 */
export function requestId(req, res, next) {
  const incoming = req.get(HEADER);
  // Un en-tete fourni par le client est repris s'il a une forme plausible, mais
  // jamais tel quel : une valeur arbitraire finirait dans les logs et dans un
  // en-tete de reponse.
  req.id = /^[\w-]{8,64}$/.test(incoming ?? '') ? incoming : randomUUID();
  res.set(HEADER, req.id);
  req.log = logger.child({ reqId: req.id });
  next();
}

/**
 * Journalise chaque requete terminee, avec sa duree et son statut.
 *
 * On ecoute `finish` plutot que d'envelopper `res.end` : l'evenement couvre
 * aussi les reponses produites par express.static et par le gestionnaire
 * d'erreurs.
 */
export function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';

    logger[level]('http', {
      reqId: req.id,
      method: req.method,
      // `originalUrl` ampute de la query string : celle-ci peut porter des jetons.
      path: req.originalUrl?.split('?')[0] ?? req.path,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      ip: req.ip,
    });
  });

  next();
}
