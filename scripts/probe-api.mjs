/**
 * Sonde de bout en bout des endpoints utilises par le back-office.
 * Usage : node scripts/probe-api.mjs
 *
 * Cree un design de test, une version, une revue et un commentaire, puis
 * supprime le design cree. N'ecrit rien d'autre en base.
 */
const BASE = process.env.API_URL ?? 'http://localhost:4000';
const results = [];

async function call(label, method, path, body, token) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* pas de corps JSON */
  }
  results.push({ label, method, path, status: res.status, ok: res.ok });
  return { status: res.status, ok: res.ok, json };
}

const login = async (email, password) => {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return (await res.json()).accessToken;
};

const admin = await login('admin@bloomworks.test', 'admin1234');
const designer = await login('lina@bloomworks.test', 'design1234');

// --- Lectures deja fonctionnelles avant le correctif (non-regression) -------
const list = await call('projets (liste)', 'GET', '/api/projects?limit=3', undefined, admin);
const projectId = list.json?.items?.[0]?.id;
await call('dashboard', 'GET', '/api/projects/dashboard', undefined, admin);
await call('utilisateurs (liste)', 'GET', '/api/users?limit=3', undefined, admin);
await call('projets publics', 'GET', '/api/public/projects');

// --- Routes a parametre de chemin (cassees avant le correctif) -------------
await call('projet par id', 'GET', `/api/projects/${projectId}`, undefined, admin);
await call('modeles du projet', 'GET', `/api/models?project=${projectId}`, undefined, admin);
await call('galeries du projet', 'GET', `/api/galleries?project=${projectId}`, undefined, admin);
await call('designs du projet', 'GET', `/api/designs?project=${projectId}`, undefined, admin);

// --- Parcours complet designs / versions / revue / commentaires ------------
const created = await call('creation design', 'POST', '/api/designs', {
  project: projectId,
  name: `ZZ sonde ${Date.now()}`,
  description: 'Design temporaire cree par scripts/probe-api.mjs',
  type: 'VILLA',
}, admin);
const designId = created.json?.design?.id;

if (designId) {
  await call('design par id', 'GET', `/api/designs/${designId}`, undefined, admin);

  const version = await call('creation version', 'POST', `/api/designs/${designId}/versions`, {
    design: designId,
    modelUrl: 'https://example.com/modele.glb',
    notes: 'Version de sonde',
    status: 'IN_REVIEW',
  }, admin);
  const versionId = version.json?.version?.id;

  await call('versions (liste)', 'GET', `/api/designs/${designId}/versions`, undefined, admin);

  if (versionId) {
    await call(
      'revue : CHANGES_REQUESTED',
      'PATCH',
      `/api/designs/${designId}/versions/${versionId}/review`,
      { status: 'CHANGES_REQUESTED', note: 'Merci de revoir la facade.' },
      admin,
    );
    await call(
      'revue : APPROVED',
      'PATCH',
      `/api/designs/${designId}/versions/${versionId}/review`,
      { status: 'APPROVED' },
      admin,
    );
    await call('commentaire (ajout)', 'POST', '/api/comments', {
      design: designId,
      version: versionId,
      project: projectId,
      body: 'Commentaire de sonde.',
    }, admin);
    await call('commentaires (liste)', 'GET', `/api/comments?version=${versionId}`, undefined, admin);

    // --- Cas limites (revue adverse) ------------------------------------
    await call(
      'forbidden:designer fait une revue',
      'PATCH',
      `/api/designs/${designId}/versions/${versionId}/review`,
      { status: 'APPROVED' },
      designer,
    );
    await call(
      'forbidden:designer supprime le design',
      'DELETE',
      `/api/designs/${designId}`,
      undefined,
      designer,
    );
    await call(
      'invalid:revue sur un design incompatible',
      'PATCH',
      `/api/designs/${projectId}/versions/${versionId}/review`,
      { status: 'CHANGES_REQUESTED', note: 'mauvaise cible' },
      admin,
    );
    await call(
      'invalid:version statut APPROVED',
      'POST',
      `/api/designs/${designId}/versions`,
      { design: designId, status: 'APPROVED', modelUrl: 'https://example.com/x.glb' },
      admin,
    );
    await call(
      'invalid:commentaire vide',
      'POST',
      '/api/comments',
      { design: designId, version: versionId, project: projectId, body: '   ' },
      admin,
    );
  }

  // --- RBAC : le designer ne doit pas pouvoir supprimer --------------------
  const forbidden = await call('designer supprime un design', 'DELETE', `/api/designs/${designId}`, undefined, designer);
  if (forbidden.status !== 403) console.log('!! attendu 403 pour le designer');

  // --- Nettoyage -----------------------------------------------------------
  await call('suppression design (nettoyage)', 'DELETE', `/api/designs/${designId}`, undefined, admin);
}

const pad = (s, n) => String(s).padEnd(n);
let failures = 0;
for (const r of results) {
  const expectForbidden = r.label.startsWith('forbidden:') || r.label.startsWith('designer ');
  const expectInvalid = r.label.startsWith('invalid:');
  const good = expectForbidden ? r.status === 403 : expectInvalid ? r.status === 400 : r.ok;
  if (!good) failures += 1;
  console.log(`${good ? 'OK  ' : 'FAIL'}  ${pad(r.status, 4)} ${pad(r.method, 7)} ${pad(r.label, 34)} ${r.path}`);
}
console.log(`\n${results.length - failures}/${results.length} conformes`);
process.exit(failures ? 1 : 0);
