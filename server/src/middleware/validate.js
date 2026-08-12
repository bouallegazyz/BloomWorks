import { z } from 'zod';
import { badRequest } from '../utils/ApiError.js';

/**
 * Applique un schema a une section de la requete (body / query / params).
 *
 * Trois formes sont utilisees par les routes :
 *
 *   1. schema Zod objet      validate({ body: createProjectSchema })
 *   2. map cle -> schema     validate({ query: { project: objectIdSchema } })
 *   3. schema Zod scalaire   validate({ params: objectIdSchema })
 *
 * Seule la forme 1 etait supportee : la forme 2 appelait `.parse` sur un objet
 * litteral (TypeError) et la forme 3 confrontait `req.params` — un objet — a un
 * schema de chaine. Les deux repondaient systematiquement 400.
 *
 * Forme 3 : le schema est applique a chaque valeur de la section, ce qui
 * correspond a l'intention sur une route `/:id`.
 * Formes 2 et 3 : les cles non decrites par le schema sont conservees.
 */
function parseSection(schema, value) {
  // Forme 3 — schema scalaire applique a chaque valeur presente.
  if (schema instanceof z.ZodString) {
    const out = { ...value };
    for (const key of Object.keys(out)) out[key] = schema.parse(out[key]);
    return out;
  }

  // Forme 1 — schema Zod complet : il gouverne toute la section.
  if (typeof schema.parse === 'function') return schema.parse(value);

  // Forme 2 — map cle -> schema : les autres cles passent telles quelles.
  const out = { ...value };
  for (const [key, keySchema] of Object.entries(schema)) {
    const parsed = keySchema.parse(out[key]);
    if (parsed === undefined) delete out[key];
    else out[key] = parsed;
  }
  return out;
}

export function validate(schemas) {
  return (req, _res, next) => {
    try {
      if (schemas.body) req.body = parseSection(schemas.body, req.body ?? {});
      if (schemas.query) req.query = parseSection(schemas.query, req.query ?? {});
      if (schemas.params) req.params = parseSection(schemas.params, req.params ?? {});
      next();
    } catch (err) {
      const issues = err?.issues;
      next(badRequest('Donnees invalides', issues?.map((i) => i.message) ?? ['Validation echouee']));
    }
  };
}
