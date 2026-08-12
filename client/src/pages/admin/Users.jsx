import { useEffect, useState } from 'react';
import { Plus, Search, Trash2, UserRound } from 'lucide-react';
import { api } from '../../api/client.js';
import Loader, { StateBlock } from '../../components/Loader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ActionButton } from '../../components/admin/ui.jsx';

const ROLES = ['admin', 'designer'];
const ROLE_LABELS = { admin: 'Administrateur', designer: 'Designer' };

const emptyForm = { name: '', email: '', password: '', role: 'designer', title: '' };

export default function Users() {
  const { user: me } = useAuth();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    api
      .get('/api/users', { page, limit: 12, search, role })
      .then(setData)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    setData(null);
    setError('');
    load();
  }, [page, role]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      load();
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const create = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/users', { ...form, role: form.role, title: form.title || '' });
      toast('Compte créé');
      setCreating(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.put(`/api/users/${u.id}`, { active: !u.active });
      toast(u.active ? 'Compte désactivé' : 'Compte activé');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const setRoleUser = async (u, next) => {
    try {
      await api.put(`/api/users/${u.id}`, { role: next });
      toast('Rôle mis à jour');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const remove = async (u) => {
    if (u.id === me.id) {
      toast('Impossible de supprimer votre propre compte', 'error');
      return;
    }
    if (!window.confirm(`Supprimer le compte de ${u.name} ?`)) return;
    try {
      await api.del(`/api/users/${u.id}`);
      toast('Compte supprimé');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (error) return <StateBlock kind="error" title="Impossible de charger" hint={error} />;
  if (!data) return <Loader label="Chargement des utilisateurs" />;

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Utilisateurs</h1>
          <p className="mt-1 text-sm text-muse">{data.total} compte(s)</p>
        </div>
        <button
          onClick={() => setCreating((v) => !v)}
          className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-paper"
        >
          {creating ? 'Fermer' : <><Plus size={16} /> Nouveau compte</>}
        </button>
      </header>

      {creating && (
        <form onSubmit={create} className="mb-8 rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-base font-medium">Créer un compte</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-muse">Nom <span className="text-accent">*</span></span>
              <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-muse">Email <span className="text-accent">*</span></span>
              <input type="email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-muse">Mot de passe <span className="text-accent">*</span></span>
              <input type="password" minLength={8} className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-muse">Fonction</span>
              <input className="field" placeholder="Designer architectural" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-muse">Rôle</span>
              <select className="field appearance-none" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                ))}
              </select>
            </label>
          </div>
          <button type="submit" className="mt-5 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-accent-ink transition hover:bg-paper">
            Créer le compte
          </button>
        </form>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faded" />
          <input className="field pl-10" placeholder="Rechercher (nom, email)…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="field sm:w-52" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tous les rôles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line">
        {data.items.map((u, i) => (
          <div key={u.id} className={`flex flex-wrap items-center gap-4 px-5 py-4 ${i > 0 ? 'border-t border-line' : ''}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/5">
              {u.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : <UserRound size={17} className="text-muse" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-sm font-medium">
                {u.name}
                {!u.active && <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wider text-faded">Inactif</span>}
                {u.id === me.id && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent">Vous</span>}
              </p>
              <p className="text-xs text-muse">{u.email}{u.title ? ` · ${u.title}` : ''}</p>
            </div>
            <select
              className="field w-auto appearance-none !py-1.5 text-xs sm:w-44"
              value={u.role}
              disabled={u.id === me.id}
              onChange={(e) => setRoleUser(u, e.target.value)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
            <ActionButton onClick={() => toggleActive(u)} disabled={u.id === me.id}>
              {u.active ? 'Désactiver' : 'Activer'}
            </ActionButton>
            <ActionButton tone="danger" onClick={() => remove(u)} disabled={u.id === me.id}>
              <Trash2 size={12} /> Suppr.
            </ActionButton>
          </div>
        ))}
        {data.items.length === 0 && <StateBlock title="Aucun utilisateur" hint="Modifiez la recherche." />}
      </div>

      {data.pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-30">Précédent</button>
          <span className="font-display text-sm text-muse">{data.page} / {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-30">Suivant</button>
        </div>
      )}
    </div>
  );
}