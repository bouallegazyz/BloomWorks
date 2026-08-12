import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Loader2, Plus, Trash2, Upload, X, GripVertical } from 'lucide-react';
import { api } from '../../api/client.js';
import Loader, { StateBlock } from '../../components/Loader.jsx';
import { Field, Input, Textarea, Select, Toggle } from '../../components/admin/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { CATEGORY_LABELS, isImage } from '../../lib/media.js';

const STATUSES = ['DRAFT', 'IN_PROGRESS', 'REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED'];
const STATUS_LABELS = {
  DRAFT: 'Brouillon',
  IN_PROGRESS: 'En cours',
  REVIEW: 'En revue',
  APPROVED: 'Approuvé',
  PUBLISHED: 'Publié',
  ARCHIVED: 'Archivé',
};

const empty = {
  title: '',
  slug: '',
  reference: '',
  description: '',
  shortDescription: '',
  client: '',
  category: 'IMMOBILIER',
  status: 'DRAFT',
  location: { address: '', city: '', country: '', lat: '', lng: '' },
  mainImage: null,
  gallery: [],
  assignedDesigners: [],
};

function MediaButton({ onPick, accept, multiple, label }) {
  const id = useMemo(() => Math.random().toString(36).slice(2), []);
  return (
    <>
      <label
        htmlFor={id}
        className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-muse transition hover:border-accent hover:text-accent"
      >
        <Upload size={18} />
        <span className="text-xs">{label}</span>
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={onPick}
      />
    </>
  );
}

export default function ProjectEditor() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [form, setForm] = useState(empty);
  const [designers, setDesigners] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setLocation = (patch) => setForm((f) => ({ ...f, location: { ...f.location, ...patch } }));

  useEffect(() => {
    const tasks = [];
    if (editing) {
      tasks.push(
        api
          .get(`/api/projects/${id}`)
          .then((res) => {
            const p = res.project;
            set({
              ...p,
              location: p.location ?? { address: '', city: '', country: '', lat: '', lng: '' },
              assignedDesigners: (p.assignedDesigners ?? []).map((d) => d.id ?? String(d._id ?? d)),
            });
          })
          .catch((err) => setError(err.message)),
      );
    }
    tasks.push(
      api
        .get('/api/users', { limit: 100, role: 'designer' })
        .then((res) => setDesigners(res.items))
        .catch(() => setDesigners([])),
    );
    Promise.allSettled(tasks).then(() => setLoading(false));
  }, []);

  const normalize = () => {
    const loc = form.location;
    const location = {
      address: loc.address || '',
      city: loc.city || '',
      country: loc.country || '',
      ...(loc.lat !== '' && !Number.isNaN(Number(loc.lat)) ? { lat: Number(loc.lat) } : {}),
      ...(loc.lng !== '' && !Number.isNaN(Number(loc.lng)) ? { lng: Number(loc.lng) } : {}),
    };
    return {
      title: form.title,
      slug: form.slug || undefined,
      reference: form.reference || '',
      description: form.description || '',
      shortDescription: form.shortDescription || '',
      client: form.client || '',
      category: form.category,
      status: form.status,
      location,
      mainImage: form.mainImage,
      gallery: form.gallery,
      assignedDesigners: form.assignedDesigners,
    };
  };

  const save = async (targetStatus) => {
    if (!form.title.trim()) {
      toast('Le titre est requis', 'error');
      return;
    }
    setSaving(true);
    try {
      const body = normalize();
      if (targetStatus) body.status = targetStatus;
      const res = editing
        ? await api.put(`/api/projects/${id}`, body)
        : await api.post('/api/projects', body);
      toast(editing ? 'Modifications enregistrées' : 'Projet créé');
      navigate(`/admin/projets/${res.project.id}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectSlug', form.slug || 'general');
    return api.upload('/api/media/image', formData);
  };

  const onMainPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImage(file);
      set({ mainImage: { ...res.media, caption: '' } });
      toast('Image principale mise à jour');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const onGalleryPick = async (e) => {
    const files = [...(e.target.files ?? [])];
    if (!files.length) return;
    setUploading(true);
    try {
      const items = [];
      for (const file of files) {
        const res = await uploadImage(file);
        items.push({ ...res.media, caption: '' });
      }
      set({ gallery: [...form.gallery, ...items] });
      toast(`${items.length} image(s) ajoutée(s)`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeGallery = (index) => {
    set({ gallery: form.gallery.filter((_, i) => i !== index) });
  };

  const moveGallery = (index, dir) => {
    const next = [...form.gallery];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    set({ gallery: next });
  };

  const toggleDesigner = (did) => {
    set({
      assignedDesigners: form.assignedDesigners.includes(did)
        ? form.assignedDesigners.filter((x) => x !== did)
        : [...form.assignedDesigners, did],
    });
  };

  const removeMainImage = async () => {
    if (form.mainImage?.key) {
      await api.del(`/api/media?key=${encodeURIComponent(form.mainImage.key)}`).catch(() => undefined);
    }
    set({ mainImage: null });
  };

  if (editing && loading) return <Loader label="Chargement du projet" />;
  if (error) return <StateBlock kind="error" title="Impossible de charger" hint={error} />;

  return (
    <div className="mx-auto max-w-3xl">
      <a
        href="/admin/projets"
        onClick={(e) => {
          e.preventDefault();
          navigate('/admin/projets');
        }}
        className="mb-6 inline-flex items-center gap-2 text-sm text-muse transition hover:text-accent"
      >
        <ArrowLeft size={15} /> Retour aux projets
      </a>

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            {editing ? 'Modifier le projet' : 'Nouveau projet'}
          </h1>
          <p className="mt-1 text-xs uppercase tracking-wider text-muse">
            {editing ? id : 'Brouillon'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => save(null)}
            disabled={saving}
            className="flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-accent hover:text-accent disabled:opacity-50"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
            Enregistrer
          </button>
          <button
            onClick={() => save('PUBLISHED')}
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-paper disabled:opacity-50"
          >
            Enregistrer et publier
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-8">
        <section className="rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-lg font-medium">Informations</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Field label="Titre" required>
              <Input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Résidence Horizon" />
            </Field>
            <Field label="Référence" hint="Interne">
              <Input value={form.reference} onChange={(e) => set({ reference: e.target.value })} placeholder="URB-2024-014" />
            </Field>
            <Field label="Slug" hint="Si vide, auto-généré">
              <Input value={form.slug} onChange={(e) => set({ slug: e.target.value })} placeholder="residence-horizon" />
            </Field>
            <Field label="Client">
              <Input value={form.client} onChange={(e) => set({ client: e.target.value })} placeholder="Groupe Immobelia" />
            </Field>
            <Field label="Catégorie">
              <Select value={form.category} onChange={(e) => set({ category: e.target.value })}>
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Statut">
              <Select value={form.status} onChange={(e) => set({ status: e.target.value })}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </Select>
            </Field>
            <div className="md:col-span-2">
              <Field label="Description courte" hint={`${form.shortDescription.length}/500`}>
                <Textarea maxLength={500} rows={3} value={form.shortDescription} onChange={(e) => set({ shortDescription: e.target.value })} />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Description">
                <Textarea rows={7} value={form.description} onChange={(e) => set({ description: e.target.value })} />
              </Field>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-lg font-medium">Localisation</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Field label="Adresse">
              <Input value={form.location.address} onChange={(e) => setLocation({ address: e.target.value })} placeholder="12 avenue du Parc" />
            </Field>
            <Field label="Ville">
              <Input value={form.location.city} onChange={(e) => setLocation({ city: e.target.value })} placeholder="Rabat" />
            </Field>
            <Field label="Pays">
              <Input value={form.location.country} onChange={(e) => setLocation({ country: e.target.value })} placeholder="Maroc" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Latitude">
                <Input type="number" step="any" value={form.location.lat} onChange={(e) => setLocation({ lat: e.target.value })} placeholder="33.9716" />
              </Field>
              <Field label="Longitude">
                <Input type="number" step="any" value={form.location.lng} onChange={(e) => setLocation({ lng: e.target.value })} placeholder="-6.8498" />
              </Field>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-lg font-medium">Visuel</h2>

          <div className="mt-5">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-muse">Image principale</p>
            {form.mainImage?.url ? (
              <div className="group relative overflow-hidden rounded-2xl border border-line">
                <img src={form.mainImage.url} alt="" className="h-56 w-full object-cover" />
                <button
                  onClick={removeMainImage}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/80 text-muse transition hover:text-red-300"
                  aria-label="Retirer"
                >
                  <X size={16} />
                </button>
                <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-3 py-1 text-[11px] text-paper backdrop-blur">
                  {form.mainImage.name || form.mainImage.mime}
                </span>
              </div>
            ) : (
              <MediaButton onPick={onMainPick} accept="image/*" label={uploading ? 'Upload…' : (editing ? 'Remplacer l’image principale' : 'Choisir une image principale')} />
            )}
          </div>

          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-muse">
              Galerie <span className="normal-case tracking-normal text-faded">({form.gallery.length})</span>
            </p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {form.gallery.map((item, i) => (
                <li key={item.key ?? `${item.url}-${i}`} className="group relative overflow-hidden rounded-xl border border-line">
                  {isImage(item.mime) ? (
                    <img src={item.url} alt="" className="h-24 w-full object-cover" />
                  ) : (
                    <span className="text-xs">
                      <a href={item.url} target="_blank" rel="noreferrer">{item.name ?? 'Fichier'}</a>
                    </span>
                  )}
                  <div className="absolute inset-x-0 top-0 flex justify-between bg-gradient-to-b from-black/60 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                    <button onClick={() => moveGallery(i, -1)} className="text-muse" disabled={i === 0} aria-label="Déplacer avant"><GripVertical size={14} /></button>
                    <button onClick={() => removeGallery(i)} className="text-red-300" aria-label="Retirer"><Trash2 size={14} /></button>
                  </div>
                  <span className="absolute bottom-1.5 left-2 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] text-paper backdrop-blur">
                    {i === 0 ? 'Couverture' : `#${i + 1}`}
                  </span>
                </li>
              ))}
              {!uploading && (
                <li>
                  <MediaButton onPick={onGalleryPick} accept="image/*" multiple label="Ajouter des images" />
                </li>
              )}
            </ul>
            {uploading && (
              <div className="mt-4 flex items-center justify-center gap-2 py-4 text-sm text-muse">
                <Loader2 size={16} className="animate-spin" /> Upload en cours…
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-lg font-medium">Équipe</h2>
          <p className="mt-1 text-sm text-muse">Designers assignés au projet.</p>
          {designers.length === 0 ? (
            <p className="mt-4 rounded-xl border border-line px-4 py-3 text-sm text-faded">
              Aucun designer pour l’instant. Créez-en un dans Utilisateurs.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {designers.map((d) => (
                <li key={d.id}>
                  <Toggle
                    checked={form.assignedDesigners.includes(d.id)}
                    onChange={() => toggleDesigner(d.id)}
                    label={`${d.name}${d.title ? ` — ${d.title}` : ''}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-8 flex items-center justify-end gap-3">
        <button
          onClick={() => save(null)}
          disabled={saving}
          className="flex items-center gap-2 rounded-full border border-line px-6 py-2.5 text-sm transition hover:border-accent hover:text-accent disabled:opacity-50"
        >
          <Check size={15} /> Enregistrer le brouillon
        </button>
      </div>
    </div>
  );
}