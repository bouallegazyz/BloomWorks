import { validate } from './src/middleware/validate.js';
import { objectIdSchema } from './src/validators/common.js';
import { createDesignSchema, reviewVersionSchema, createVersionSchema } from './src/validators/design.js';
import { queryProjectSchema, updateProjectSchema } from './src/validators/project.js';

const OID = 'a'.repeat(24);

function run(label, schemas, req) {
  const mw = validate(schemas);
  let outcome = null;
  mw(req, {}, (err) => {
    outcome = err ? { status: err.status ?? err.statusCode, msg: err.message, details: err.details } : 'NEXT_OK';
  });
  console.log('---', label);
  console.log('   outcome:', JSON.stringify(outcome));
  console.log('   params :', JSON.stringify(req.params), ' query:', JSON.stringify(req.query), ' body:', JSON.stringify(req.body));
}

// 1. forme 1 body objet
run('POST /designs body ok', { body: createDesignSchema },
  { body: { project: OID, name: 'X', bogus: 1 }, query: {}, params: {} });

// 2. forme 2 query requise
run('GET /designs?project=OID', { query: { project: objectIdSchema } },
  { body: {}, query: { project: OID, page: '3', foo: 'bar' }, params: {} });
run('GET /designs (sans project)', { query: { project: objectIdSchema } },
  { body: {}, query: {}, params: {} });
run('GET /designs?project= (vide)', { query: { project: objectIdSchema } },
  { body: {}, query: { project: '' }, params: {} });
run('GET /galleries?project= (optional, vide)', { query: { project: objectIdSchema.optional() } },
  { body: {}, query: { project: '' }, params: {} });
run('GET /galleries (optional, absent)', { query: { project: objectIdSchema.optional() } },
  { body: {}, query: {}, params: {} });
run('GET /galleries?project[$ne]=', { query: { project: objectIdSchema.optional() } },
  { body: {}, query: { project: { $ne: '' } }, params: {} });

// 3. forme 3 params scalaire
run('GET /designs/:id', { params: objectIdSchema },
  { body: {}, query: {}, params: { id: OID } });
run('GET /designs/:id invalide', { params: objectIdSchema },
  { body: {}, query: {}, params: { id: 'nope' } });
run('forme3 multi-params hypothetique (:projectId/:slug)', { params: objectIdSchema },
  { body: {}, query: {}, params: { projectId: OID, slug: 'villa-2024' } });

// 4. forme 2 params multi
run('PATCH /designs/:designId/versions/:id/review', { params: { designId: objectIdSchema, id: objectIdSchema }, body: reviewVersionSchema },
  { body: { status: 'APPROVED', note: 'ok' }, query: {}, params: { designId: OID, id: OID } });

// 5. query objet zod (forme 1) : defaults + strip
run('GET /projects?search=a&extra=1', { query: queryProjectSchema },
  { body: {}, query: { search: 'a', extra: '1' }, params: {} });

// 6. body partial
run('PUT /projects/:id', { params: objectIdSchema, body: updateProjectSchema },
  { body: { title: 'Nouveau titre' }, query: {}, params: { id: OID } });

// 7. createVersion body
run('POST /designs/:designId/versions', { params: { designId: objectIdSchema }, body: createVersionSchema },
  { body: { design: OID, modelUrl: 'https://x.test/a.glb' }, query: {}, params: { designId: OID } });
run('POST versions sans modelUrl', { params: { designId: objectIdSchema }, body: createVersionSchema },
  { body: { design: OID }, query: {}, params: { designId: OID } });

// 8. body absent
run('POST /designs body vide', { body: createDesignSchema },
  { body: undefined, query: {}, params: {} });
