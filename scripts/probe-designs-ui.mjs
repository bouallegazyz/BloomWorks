/**
 * Rejoue exactement la sequence d'appels des ecrans Designs.jsx et
 * DesignDetail.jsx, dans l'ordre, avec les memes corps de requete.
 * Toute donnee creee est supprimee a la fin.
 *
 * Usage : node scripts/probe-designs-ui.mjs
 */
const BASE = process.env.API_URL ?? 'http://localhost:4000';
const steps = [];
let token = '';

async function step(label, method, path, { body, form, expect = [200, 201] } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* pas de corps */
  }
  const ok = expect.includes(res.status);
  steps.push({ label, method, path, status: res.status, ok, detail: ok ? '' : JSON.stringify(json) });
  return json;
}

const auth = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'admin@bloomworks.test', password: 'admin1234' }),
});
token = (await auth.json()).accessToken;

/* ---- Designs.jsx : montage ------------------------------------------ */
const projects = await step('Designs: liste projets', 'GET', '/api/projects?limit=100&sort=updatedAt');
const project = projects?.items?.[0];
await step('Designs: liste designers', 'GET', '/api/users?limit=100&role=designer');
await step('Designs: designs du projet', 'GET', `/api/designs?project=${project.id}`);

/* ---- Designs.jsx : creation ----------------------------------------- */
const createdDesign = await step('Designs: creer un design', 'POST', '/api/designs', {
  body: {
    project: project.id,
    name: `ZZ sonde UI ${Date.now()}`,
    type: 'VILLA',
    description: 'Cree par scripts/probe-designs-ui.mjs',
    assignedTo: [],
  },
  expect: [201],
});
const designId = createdDesign?.design?.id;

/* ---- DesignDetail.jsx : montage ------------------------------------- */
const detail = await step('Detail: charger le design', 'GET', `/api/designs/${designId}`);
await step('Detail: charger le projet (slug)', 'GET', `/api/projects/${detail.design.project}`);
const slug = project.slug;

/* ---- DesignDetail.jsx : upload GLB puis creation de version --------- */
const glb = new Blob([new Uint8Array([0x67, 0x6c, 0x54, 0x46])], { type: 'application/octet-stream' });
const modelForm = new FormData();
modelForm.append('file', glb, 'villa-type-a.glb');
modelForm.append('projectSlug', slug);
modelForm.append('scope', 'model');
const uploadedModel = await step('Detail: upload GLB (octet-stream)', 'POST', '/api/media/model', {
  form: modelForm,
  expect: [201],
});

const png = new Blob(
  [Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))],
  { type: 'image/png' },
);
const previewForm = new FormData();
previewForm.append('file', png, 'apercu.png');
previewForm.append('projectSlug', slug);
previewForm.append('scope', 'image');
const uploadedPreview = await step('Detail: upload apercu', 'POST', '/api/media/image', {
  form: previewForm,
  expect: [201],
});

const version = await step('Detail: creer la version', 'POST', `/api/designs/${designId}/versions`, {
  body: {
    design: designId,
    modelUrl: uploadedModel.media.url,
    previewImage: uploadedPreview.media,
    notes: 'Premiere version de sonde.',
    status: 'IN_REVIEW',
  },
  expect: [201],
});
const versionId = version?.version?.id;

/* ---- DesignDetail.jsx : fil de commentaires ------------------------- */
await step('Detail: lire les commentaires', 'GET', `/api/comments?version=${versionId}`);
await step('Detail: ajouter un commentaire', 'POST', '/api/comments', {
  body: { design: designId, version: versionId, project: project.id, body: 'Commentaire de sonde.' },
  expect: [201],
});

/* ---- DesignDetail.jsx : revue --------------------------------------- */
await step('Detail: demander des modifications', 'PATCH', `/api/designs/${designId}/versions/${versionId}/review`, {
  body: { status: 'CHANGES_REQUESTED', note: 'Revoir les materiaux de facade.' },
});
await step('Detail: approuver', 'PATCH', `/api/designs/${designId}/versions/${versionId}/review`, {
  body: { status: 'APPROVED' },
});

/* ---- Verification du contenu, pas seulement des codes HTTP ---------- */
const after = await step('Detail: recharger apres revue', 'GET', `/api/designs/${designId}`);
const thread = await step('Detail: relire les commentaires', 'GET', `/api/comments?version=${versionId}`);

const checks = [
  ['design.versions present dans GET /api/designs/:id', Array.isArray(after?.design?.versions)],
  ['la version apparait dans design.versions', (after?.design?.versions ?? []).some((v) => v.id === versionId)],
  ['statut de la version = APPROVED', after?.design?.versions?.[0]?.status === 'APPROVED'],
  ['approvedAt renseigne', Boolean(after?.design?.versions?.[0]?.approvedAt)],
  ['statut du design passe a APPROVED', after?.design?.status === 'APPROVED'],
  ['design.currentVersion mis a jour', after?.design?.currentVersion === 1],
  ['la note de revue a cree un commentaire', (thread?.items ?? []).length >= 2],
  ['auteur du commentaire peuple (name)', Boolean(thread?.items?.[0]?.author?.name)],
  ['auteur du commentaire peuple (role)', Boolean(thread?.items?.[0]?.author?.role)],
  ['uploadedBy peuple sur la version (objet avec name)', Boolean(after?.design?.versions?.[0]?.uploadedBy?.name)],
  ['uploadedBy role renseigne', Boolean(after?.design?.versions?.[0]?.uploadedBy?.role)],
  ['modelUrl est une URL absolue', /^https?:\/\//.test(after?.design?.versions?.[0]?.modelUrl ?? '')],
];

/* ---- Nettoyage ------------------------------------------------------ */
await step('Nettoyage: supprimer le design', 'DELETE', `/api/designs/${designId}`);
for (const key of [uploadedModel?.media?.key, uploadedPreview?.media?.key].filter(Boolean)) {
  await step(`Nettoyage: supprimer ${key.split('/').pop()}`, 'DELETE', `/api/media?key=${encodeURIComponent(key)}`);
}

/* ---- Rapport -------------------------------------------------------- */
const pad = (s, n) => String(s).padEnd(n);
let fail = 0;
console.log('APPELS\n');
for (const s of steps) {
  if (!s.ok) fail += 1;
  console.log(`${s.ok ? 'OK  ' : 'FAIL'}  ${pad(s.status, 4)} ${pad(s.method, 7)} ${pad(s.label, 36)} ${s.detail}`);
}
console.log('\nCONTENU DES REPONSES\n');
for (const [label, pass] of checks) {
  if (!pass) fail += 1;
  console.log(`${pass ? 'OK  ' : 'FAIL'}  ${label}`);
}
console.log(`\n${fail === 0 ? 'Tout est conforme' : `${fail} echec(s)`}`);
process.exit(fail ? 1 : 0);
