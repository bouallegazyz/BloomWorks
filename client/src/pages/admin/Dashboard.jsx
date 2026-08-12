import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FolderKanban, Rocket, Eye, PenLine, Boxes, Users as UsersIcon, AlertTriangle } from 'lucide-react';
import { api } from '../../api/client.js';
import Loader, { StateBlock } from '../../components/Loader.jsx';
import { StatusBadge } from '../../components/admin/ui.jsx';
import { CATEGORY_LABELS } from '../../lib/media.js';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/projects/dashboard')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <StateBlock kind="error" title="Impossible de charger" hint={error} />;
  if (!data) return <Loader label="Chargement du tableau de bord" />;

  const s = data.stats;
  const cards = [
    { label: 'Projets au total', value: s.totalProjects, icon: FolderKanban },
    { label: 'En cours', value: s.projectsInProgress, icon: PenLine },
    { label: 'En attente de revue', value: s.designsToReview, icon: AlertTriangle, accent: true },
    { label: 'Publiés', value: s.published, icon: Rocket },
    { label: 'Modèles 3D', value: s.modelsCount, icon: Boxes },
    { label: 'Designers actifs', value: s.activeUsers, icon: UsersIcon },
  ];

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-3xl font-medium tracking-tight">Tableau de bord</h1>
        <p className="mt-1 text-sm text-muse">Vue d’ensemble de votre plateforme.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-ink-soft p-5">
            <div className="flex items-center justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-full border ${c.accent ? 'border-accent/50 text-accent' : 'border-line text-muse'}`}>
                <c.icon size={17} />
              </span>
              <span className="font-display text-3xl font-medium">{c.value}</span>
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.18em] text-muse">{c.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-medium">Activité récente</h2>
          <Link to="/admin/projets" className="flex items-center gap-1 text-sm text-muse transition hover:text-accent">
            Tous les projets <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-line">
          {data.recent.map((p, i) => (
            <Link
              key={p.id}
              to={`/admin/projets/${p.id}`}
              className={`flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.03] ${i > 0 ? 'border-t border-line' : ''}`}
            >
              <div className="flex min-w-0 items-center gap-4">
                <span className="font-display text-sm text-muse">{String(i + 1).padStart(2, '0')}</span>
                {p.mainImage?.url ? (
                  <img src={p.mainImage.url} alt="" className="h-10 w-14 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-10 w-14 items-center justify-center rounded-lg bg-white/5 text-xs text-muse">
                    {p.title?.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-muse">{CATEGORY_LABELS[p.category]} · {new Date(p.updatedAt).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
              <StatusBadge status={p.status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}