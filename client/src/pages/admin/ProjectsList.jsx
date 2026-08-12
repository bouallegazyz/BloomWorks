import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Trash2, Pencil, ChevronLeft, ChevronRight, Eye, EyeOff, ArrowUpRight } from 'lucide-react';
import { api } from '../../api/client.js';
import Loader, { StateBlock } from '../../components/Loader.jsx';
import { StatusBadge, ActionButton } from '../../components/admin/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { CATEGORY_LABELS, PROJECT_STATUSES } from '../../lib/media.js';

export default function ProjectsList() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    api
      .get('/api/projects', { page, limit: 9, search, status })
      .then(setData)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    setData(null);
    setError('');
    load();
  }, [page, status]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      load();
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const togglePublish = async (project) => {
    setBusyId(project.id);
    try {
      const next = project.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
      await api.patch(`/api/projects/${project.id}/publish`, { status: next });
      toast(next === 'PUBLISHED' ? 'Projet publié' : 'Projet retiré de la publication');
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (project) => {
    if (!window.confirm(`Supprimer « ${project.title} » et tous ses médias ?`)) return;
    try {
      await api.del(`/api/projects/${project.id}`);
      toast('Projet supprimé');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (error) return <StateBlock kind="error" title="Impossible de charger" hint={error} />;
  if (!data) return <Loader label="Chargement des projets" />;

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Projets</h1>
          <p className="mt-1 text-sm text-muse">{data.total} projet(s)</p>
        </div>
        <Link
          to="/admin/projets/nouveau"
          className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-paper"
        >
          <Plus size={16} /> Nouveau projet
        </Link>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faded" />
          <input
            className="field pl-10"
            placeholder="Rechercher (titre, référence, client)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="field sm:w-52" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.items.map((p) => (
          <article key={p.id} className="group overflow-hidden rounded-2xl border border-line bg-ink-soft transition hover:border-accent/40">
            <button onClick={() => navigate(`/admin/projets/${p.id}`)} className="relative block h-40 w-full overflow-hidden">
              {p.mainImage?.url ? (
                <img src={p.mainImage.url} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <div className="flex h-full items-center justify-center bg-white/[0.03] font-display text-3xl text-muse/30">
                  {p.title?.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="absolute left-3 top-3"><StatusBadge status={p.status} /></span>
              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-ink/70 text-muse opacity-0 backdrop-blur transition group-hover:opacity-100">
                <ArrowUpRight size={15} />
              </span>
            </button>
            <div className="p-4">
              <h2 className="font-display text-lg font-medium leading-snug">{p.title}</h2>
              <p className="mt-1 text-xs text-muse">
                {CATEGORY_LABELS[p.category] ?? p.category}
                {p.location?.city ? ` · ${p.location.city}` : ''}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ActionButton onClick={() => navigate(`/admin/projets/${p.id}`)} tone="default">
                  <Pencil size={12} /> Modifier
                </ActionButton>
                <ActionButton onClick={() => togglePublish(p)} disabled={busyId === p.id}>
                  {p.status === 'PUBLISHED' ? <EyeOff size={12} /> : <Eye size={12} />}
                  {p.status === 'PUBLISHED' ? 'Dépublier' : 'Publier'}
                </ActionButton>
                <ActionButton onClick={() => remove(p)} tone="danger" className="ml-auto">
                  <Trash2 size={12} /> Suppr.
                </ActionButton>
              </div>
            </div>
          </article>
        ))}
        {data.items.length === 0 && (
          <div className="col-span-full">
            <StateBlock title="Aucun projet" hint="Créez votre premier projet pour démarrer.">
              <Link to="/admin/projets/nouveau" className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink">
                <Plus size={16} /> Nouveau projet
              </Link>
            </StateBlock>
          </div>
        )}
      </div>

      {data.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line disabled:opacity-30"
            aria-label="Précédent"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-display text-sm text-muse">{data.page} / {data.pages}</span>
          <button
            disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line disabled:opacity-30"
            aria-label="Suivant"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}