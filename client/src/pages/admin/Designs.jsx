import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DraftingCompass, Plus, Trash2, ArrowUpRight, Layers, X } from 'lucide-react';
import { api, formatApiError } from '../../api/client.js';
import Loader, { StateBlock } from '../../components/Loader.jsx';
import { Field, Input, Textarea, Select, Toggle, StatusBadge, ActionButton } from '../../components/admin/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { DESIGN_TYPE_LABELS } from '../../lib/media.js';

const emptyForm = { name: '', type: 'MASTERPLAN', description: '', assignedTo: [] };

export default function Designs() {
  const [params, setParams] = useSearchParams();
  const projectId = params.get('project') ?? '';
  const { toast } = useToast();

  const [projects, setProjects] = useState(null);
  const [projectsError, setProjectsError] = useState('');
  const [designers, setDesigners] = useState([]);

  const [designs, setDesigns] = useState(null);
  const [designsError, setDesignsError] = useState('');

  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Projets + designers : charges une seule fois.
  useEffect(() => {
    api
      // 'updatedAt' est deja decroissant cote serveur (SORT_MAP) ; '-updatedAt'
      // n'appartient pas a l'enum accepte par queryProjectSchema.
      .get('/api/projects', { limit: 100, sort: 'updatedAt' })
      .then((res) => setProjects(res.items))
      .catch((err) => setProjectsError(formatApiError(err)));

    api
      .get('/api/users', { limit: 100, role: 'designer' })
      .then((res) => setDesigners(res.items))
      .catch(() => setDesigners([]));
  }, []);

  const loadDesigns = useCallback(() => {
    if (!projectId) {
      setDesigns(null);
      return;
    }
    setDesigns(null);
    setDesignsError('');
    api
      .get('/api/designs', { project: projectId })
      .then((res) => setDesigns(res.items))
      .catch((err) => setDesignsError(formatApiError(err)));
  }, [projectId]);

  useEffect(() => {
    loadDesigns();
  }, [loadDesigns]);

  const selectProject = (id) => {
    setCreating(false);
    setForm(emptyForm);
    setParams(id ? { project: id } : {}, { replace: true });
  };

  const create = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast('Le nom du design est requis', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/api/designs', {
        project: projectId,
        name: form.name.trim(),
        type: form.type,
        description: form.description,
        assignedTo: form.assignedTo,
      });
      toast('Design créé');
      setForm(emptyForm);
      setCreating(false);
      loadDesigns();
    } catch (err) {
      toast(formatApiError(err, 'Création impossible'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (design) => {
    if (!window.confirm(`Supprimer « ${design.name} », ses versions et ses commentaires ?`)) return;
    try {
      await api.del(`/api/designs/${design.id}`);
      toast('Design supprimé');
      loadDesigns();
    } catch (err) {
      toast(formatApiError(err, 'Suppression impossible'), 'error');
    }
  };

  const toggleDesigner = (id) => {
    setForm((f) => ({
      ...f,
      assignedTo: f.assignedTo.includes(id) ? f.assignedTo.filter((x) => x !== id) : [...f.assignedTo, id],
    }));
  };

  if (projectsError) return <StateBlock kind="error" title="Impossible de charger les projets" hint={projectsError} />;
  if (!projects) return <Loader label="Chargement des projets" />;

  const project = projects.find((p) => p.id === projectId) ?? null;

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-accent">
            <DraftingCompass size={18} />
          </span>
          <div>
            <h1 className="font-display text-3xl font-medium tracking-tight">Designs</h1>
            <p className="mt-1 text-sm text-muse">
              {project ? `${project.title} · ${designs?.length ?? '…'} design(s)` : 'Choisissez un projet pour voir ses designs.'}
            </p>
          </div>
        </div>
        {projectId ? (
          <button
            onClick={() => setCreating((v) => !v)}
            className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-paper"
          >
            {creating ? (
              <>
                <X size={16} /> Fermer
              </>
            ) : (
              <>
                <Plus size={16} /> Nouveau design
              </>
            )}
          </button>
        ) : null}
      </header>

      <div className="mb-6 max-w-md">
        <Field label="Projet" hint={projects.length === 0 ? 'Aucun projet' : undefined}>
          <Select value={projectId} onChange={(e) => selectProject(e.target.value)}>
            <option value="">— Sélectionner un projet —</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {projects.length === 0 ? (
        <StateBlock title="Aucun projet" hint="Créez d’abord un projet pour y rattacher des designs.">
          <Link
            to="/admin/projets/nouveau"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink"
          >
            <Plus size={16} /> Nouveau projet
          </Link>
        </StateBlock>
      ) : null}

      {creating && projectId ? (
        <form onSubmit={create} className="mb-8 rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-base font-medium">Créer un design</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <Field label="Nom" required>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Villa Type A"
                maxLength={160}
              />
            </Field>
            <Field label="Type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {Object.entries(DESIGN_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="md:col-span-2">
              <Field label="Description">
                <Textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Typologie, surface, intention architecturale…"
                />
              </Field>
            </div>
          </div>

          {designers.length > 0 ? (
            <div className="mt-5">
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-muse">Designers assignés</p>
              <ul className="flex flex-col gap-2">
                {designers.map((d) => (
                  <li key={d.id}>
                    <Toggle
                      checked={form.assignedTo.includes(d.id)}
                      onChange={() => toggleDesigner(d.id)}
                      label={`${d.name}${d.title ? ` — ${d.title}` : ''}`}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={saving}
            className="mt-6 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-paper disabled:opacity-50"
          >
            {saving ? 'Création…' : 'Créer le design'}
          </button>
        </form>
      ) : null}

      {!projectId ? (
        <StateBlock title="Aucun projet sélectionné" hint="Les designs sont rattachés à un projet." />
      ) : designsError ? (
        <StateBlock kind="error" title="Impossible de charger les designs" hint={designsError} />
      ) : !designs ? (
        <Loader label="Chargement des designs" />
      ) : designs.length === 0 ? (
        <StateBlock title="Aucun design" hint="Créez le premier design de ce projet.">
          <button
            onClick={() => setCreating(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink"
          >
            <Plus size={16} /> Nouveau design
          </button>
        </StateBlock>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {designs.map((design) => {
            const versions = design.versions ?? [];
            const latest = versions[0] ?? null;
            return (
              <article
                key={design.id}
                className="group flex flex-col rounded-2xl border border-line bg-ink-soft p-5 transition hover:border-accent/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-accent">
                      {DESIGN_TYPE_LABELS[design.type] ?? design.type}
                    </span>
                    <h2 className="mt-1.5 truncate font-display text-xl font-medium">{design.name}</h2>
                  </div>
                  <StatusBadge status={design.status} />
                </div>

                {design.description ? (
                  <p className="mt-3 line-clamp-2 text-sm text-muse">{design.description}</p>
                ) : null}

                <div className="mt-4 flex items-center gap-4 text-xs text-muse">
                  <span className="flex items-center gap-1.5">
                    <Layers size={13} /> {versions.length} version(s)
                  </span>
                  {latest ? (
                    <span className="flex items-center gap-1.5">
                      v{latest.versionNumber} · <StatusBadge status={latest.status} />
                    </span>
                  ) : (
                    <span className="text-faded">Aucune version</span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <Link
                    to={`/admin/designs/${design.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium transition hover:border-accent hover:text-accent"
                  >
                    Ouvrir <ArrowUpRight size={12} />
                  </Link>
                  <ActionButton tone="danger" className="ml-auto" onClick={() => remove(design)}>
                    <Trash2 size={12} /> Suppr.
                  </ActionButton>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
