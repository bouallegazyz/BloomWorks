import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Box,
  Check,
  ExternalLink,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Undo2,
  UserRound,
} from 'lucide-react';
import { api, formatApiError } from '../../api/client.js';
import Loader, { StateBlock } from '../../components/Loader.jsx';
import MediaUploader from '../../components/admin/MediaUploader.jsx';
import { Field, Textarea, Select, StatusBadge, ActionButton } from '../../components/admin/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { DESIGN_TYPE_LABELS, formatBytes } from '../../lib/media.js';

const NEW_VERSION_STATUSES = [
  { value: 'DRAFT', label: 'Brouillon' },
  { value: 'IN_REVIEW', label: 'Soumettre en revue' },
];

const dateTime = (value) =>
  value ? new Date(value).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : '';

/* ------------------------------------------------------------------ */
/* Fil de commentaires d'une version                                    */
/* ------------------------------------------------------------------ */

function CommentThread({ design, version, projectId }) {
  const { toast } = useToast();
  const [comments, setComments] = useState(null);
  const [error, setError] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    setError('');
    api
      .get('/api/comments', { version: version.id })
      .then((res) => setComments(res.items))
      .catch((err) => setError(formatApiError(err)));
  }, [version.id]);

  useEffect(() => {
    load();
  }, [load]);

  const send = async (e) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    setSending(true);
    try {
      await api.post('/api/comments', {
        design,
        version: version.id,
        project: projectId,
        body: text,
      });
      setBody('');
      load();
    } catch (err) {
      toast(formatApiError(err, 'Commentaire non envoyé'), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-4 border-t border-line pt-4">
      {error ? (
        <p className="text-sm text-red-300">{error}</p>
      ) : !comments ? (
        <p className="text-sm text-muse">Chargement des commentaires…</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-faded">Aucun commentaire sur cette version.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((c) => (
            <li key={c.id ?? c._id} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/5">
                {c.author?.avatar ? (
                  <img src={c.author.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  <UserRound size={14} className="text-muse" />
                )}
              </span>
              <div className="min-w-0 flex-1 rounded-xl border border-line bg-ink-raise/50 px-4 py-3">
                <p className="flex flex-wrap items-baseline gap-2">
                  <span className="text-sm font-medium">{c.author?.name ?? 'Utilisateur'}</span>
                  <span className="text-[10px] uppercase tracking-wider text-accent">{c.author?.role}</span>
                  <span className="text-[11px] text-faded">{dateTime(c.createdAt)}</span>
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm text-muse">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={send} className="mt-4 flex items-start gap-2">
        <Textarea
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Écrire un commentaire…"
          className="field min-h-0 flex-1 resize-y"
        />
        <button
          type="submit"
          disabled={sending || !body.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition hover:bg-paper disabled:opacity-40"
          aria-label="Envoyer le commentaire"
        >
          {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Carte d'une version                                                  */
/* ------------------------------------------------------------------ */

function VersionCard({ designId, projectId, version, isAdmin, onReviewed }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');

  const review = async (status) => {
    if (status === 'CHANGES_REQUESTED' && !note.trim()) {
      toast('Précisez les modifications attendues dans la note', 'error');
      return;
    }
    setBusy(status);
    try {
      await api.patch(`/api/designs/${designId}/versions/${version.id}/review`, {
        status,
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      toast(
        status === 'APPROVED'
          ? `Version ${version.versionNumber} approuvée`
          : status === 'CHANGES_REQUESTED'
            ? 'Modifications demandées'
            : 'Version remise en revue',
      );
      setNote('');
      onReviewed();
    } catch (err) {
      toast(formatApiError(err, 'Revue impossible'), 'error');
    } finally {
      setBusy('');
    }
  };

  return (
    <article className="rounded-2xl border border-line bg-ink-soft p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {version.previewImage?.url ? (
            <img
              src={version.previewImage.url}
              alt=""
              className="h-16 w-24 shrink-0 rounded-xl border border-line object-cover"
            />
          ) : (
            <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-line bg-white/[0.03] text-muse">
              <Box size={18} />
            </span>
          )}
          <div>
            <p className="flex items-center gap-2.5">
              <span className="font-display text-xl font-medium">v{version.versionNumber}</span>
              <StatusBadge status={version.status} />
            </p>
            <p className="mt-1 text-xs text-muse">
              {version.uploadedBy?.name ? `${version.uploadedBy.name} · ` : ''}
              {dateTime(version.createdAt)}
              {version.approvedAt ? ` · approuvée le ${dateTime(version.approvedAt)}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {version.modelUrl ? (
            <a
              href={version.modelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium transition hover:border-accent hover:text-accent"
            >
              <ExternalLink size={12} /> Modèle
            </a>
          ) : null}
          <ActionButton onClick={() => setOpen((v) => !v)}>
            <MessageSquare size={12} /> {open ? 'Masquer' : 'Revue & commentaires'}
          </ActionButton>
        </div>
      </div>

      {version.notes ? (
        <p className="mt-4 whitespace-pre-wrap rounded-xl border border-line bg-ink-raise/40 px-4 py-3 text-sm text-muse">
          {version.notes}
        </p>
      ) : null}

      {open ? (
        <>
          <div className="mt-5 rounded-xl border border-line bg-ink-raise/40 p-4">
            <Field label="Note de revue" hint="Obligatoire pour demander des modifications">
              <Textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Merci de revoir les matériaux de façade…"
              />
            </Field>
            <p className="mt-1.5 text-[11px] text-faded">
              La note est publiée comme commentaire sur cette version.
            </p>
            {isAdmin ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <ActionButton tone="accent" disabled={Boolean(busy)} onClick={() => review('APPROVED')}>
                  {busy === 'APPROVED' ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                  Approuver
                </ActionButton>
                <ActionButton tone="danger" disabled={Boolean(busy)} onClick={() => review('CHANGES_REQUESTED')}>
                  {busy === 'CHANGES_REQUESTED' ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Undo2 size={12} />
                  )}
                  Demander des modifications
                </ActionButton>
                <ActionButton disabled={Boolean(busy)} onClick={() => review('IN_REVIEW')}>
                  {busy === 'IN_REVIEW' ? <Loader2 size={12} className="animate-spin" /> : <RotateCcw size={12} />}
                  Remettre en revue
                </ActionButton>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-line bg-ink-raise/40 px-4 py-3 text-xs text-faded">
                Réservé à l’administrateur : approbation et demandes de modification sont effectuées côté admin.
              </p>
            )}
          </div>

          <CommentThread design={designId} version={version} projectId={projectId} />
        </>
      ) : null}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */

export default function DesignDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [design, setDesign] = useState(null);
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');

  const [model, setModel] = useState(null);
  const [preview, setPreview] = useState(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('IN_REVIEW');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setError('');
    api
      .get(`/api/designs/${id}`)
      .then((res) => setDesign(res.design))
      .catch((err) => setError(formatApiError(err)));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Le slug du projet sert de prefixe aux cles de stockage des fichiers.
  useEffect(() => {
    const projectId = design?.project;
    if (!projectId) return;
    api
      .get(`/api/projects/${projectId}`)
      .then((res) => setProject(res.project))
      .catch(() => setProject(null));
  }, [design?.project]);

  const createVersion = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/api/designs/${id}/versions`, {
        design: id,
        ...(model?.url ? { modelUrl: model.url } : {}),
        ...(preview ? { previewImage: preview } : {}),
        notes,
        status,
      });
      toast('Version créée');
      setModel(null);
      setPreview(null);
      setNotes('');
      setStatus('IN_REVIEW');
      load();
    } catch (err) {
      toast(formatApiError(err, 'Création de version impossible'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (error) return <StateBlock kind="error" title="Impossible de charger le design" hint={error} />;
  if (!design) return <Loader label="Chargement du design" />;

  const versions = design.versions ?? [];

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to={`/admin/designs${design.project ? `?project=${design.project}` : ''}`}
        className="mb-6 inline-flex items-center gap-2 text-sm text-muse transition hover:text-accent"
      >
        <ArrowLeft size={15} /> Retour aux designs
      </Link>

      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-accent">
            {DESIGN_TYPE_LABELS[design.type] ?? design.type}
          </span>
          <h1 className="mt-1.5 font-display text-3xl font-medium tracking-tight">{design.name}</h1>
          <p className="mt-1 text-sm text-muse">
            {project?.title ? `${project.title} · ` : ''}
            {versions.length} version(s)
            {design.currentVersion ? ` · courante : v${design.currentVersion}` : ''}
          </p>
        </div>
        <StatusBadge status={design.status} />
      </header>

      {design.description ? (
        <p className="mb-8 rounded-2xl border border-line bg-ink-soft px-6 py-5 text-sm leading-relaxed text-muse">
          {design.description}
        </p>
      ) : null}

      {/* NOUVELLE VERSION */}
      <section className="mb-10 rounded-2xl border border-line bg-ink-soft p-6">
        <h2 className="font-display text-lg font-medium">Nouvelle version</h2>
        <p className="mt-1 text-sm text-muse">
          Téléversez le modèle 3D, puis créez la version. Formats web : GLB / GLTF.
        </p>

        <form onSubmit={createVersion} className="mt-6 flex flex-col gap-6">
          <MediaUploader
            scope="model"
            projectSlug={project?.slug ?? 'general'}
            value={model ? [model] : []}
            onChange={(list) => setModel(list[list.length - 1] ?? null)}
            multiple={false}
            accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
            label="Modèle 3D"
            hint={model ? formatBytes(model.size) : 'GLB ou GLTF'}
          />

          <MediaUploader
            scope="image"
            projectSlug={project?.slug ?? 'general'}
            value={preview ? [preview] : []}
            onChange={(list) => setPreview(list[list.length - 1] ?? null)}
            multiple={false}
            accept="image/*"
            label="Image d’aperçu"
            hint="Optionnelle"
          />

          <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
            <Field label="Notes de version">
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ce qui change par rapport à la version précédente…"
              />
            </Field>
            <Field label="Statut">
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                {NEW_VERSION_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {!model ? (
            <p className="-mt-2 text-[11px] text-faded">
              Aucun modèle sélectionné : la version sera créée sans fichier 3D.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={saving}
            className="self-start rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-paper disabled:opacity-50"
          >
            {saving ? 'Création…' : `Créer la version v${versions.length + 1}`}
          </button>
        </form>
      </section>

      {/* VERSIONS */}
      <section>
        <h2 className="mb-4 font-display text-lg font-medium">Versions</h2>
        {versions.length === 0 ? (
          <StateBlock title="Aucune version" hint="Téléversez un modèle pour créer la première version." />
        ) : (
          <div className="flex flex-col gap-4">
            {versions.map((version) => (
              <VersionCard
                key={version.id ?? version._id}
                designId={id}
                projectId={design.project}
                version={version}
                isAdmin={isAdmin}
                onReviewed={load}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
