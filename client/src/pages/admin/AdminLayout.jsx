import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  FolderKanban,
  DraftingCompass,
  Boxes,
  Rotate3d,
  MapPin,
  Trees,
  Cpu,
  FileText,
  Users,
  Settings,
  LogOut,
  ArrowUpRight,
  Menu,
  X,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Seo from '../../components/Seo.jsx';
import BloomworksLogo from '../../components/BloomworksLogo.jsx';

// `soon` : l'API existe, l'écran de gestion reste à construire.
const NAV_GROUPS = [
  {
    title: 'Pilotage',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/projets', label: 'Projets', icon: FolderKanban },
    ],
  },
  {
    title: 'Contenus',
    items: [
      { to: '/admin/designs', label: 'Designs', icon: DraftingCompass },
      { to: '/admin/modeles-3d', label: 'Modèles 3D', icon: Boxes, soon: true },
      { to: '/admin/visites-360', label: 'Visites 360°', icon: Rotate3d, soon: true },
      { to: '/admin/localisations', label: 'Localisations', icon: MapPin, soon: true },
      { to: '/admin/commodites', label: 'Commodités', icon: Trees, soon: true },
      { to: '/admin/technologies', label: 'Technologies', icon: Cpu, soon: true },
      { to: '/admin/documents', label: 'Documents', icon: FileText, soon: true },
    ],
  },
  {
    title: 'Administration',
    items: [
      { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: Users },
      { to: '/admin/reglages', label: 'Réglages', icon: Settings, soon: true },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    toast('Déconnecté');
    navigate('/connexion');
  };

  return (
    <div className="relative min-h-screen">
      <Seo title="Administration" robots="noindex" />
      <div className="grain" />

      <button
        className="fixed right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-ink/80 backdrop-blur lg:hidden"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-ink-soft/95 backdrop-blur transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-1 px-6 py-6">
          <Link to="/" className="flex items-center">
            <BloomworksLogo size={56} />
          </Link>
          <span className="ml-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent">
            admin
          </span>
        </div>

        <nav className="mt-2 flex flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <p className="px-3.5 pb-1 text-[10px] uppercase tracking-[0.22em] text-faded">{group.title}</p>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                      isActive ? 'bg-accent text-ink' : 'text-muse hover:bg-white/5 hover:text-paper'
                    }`
                  }
                >
                  <item.icon size={16} />
                  {item.label}
                  {item.soon ? (
                    <span className="ml-auto text-[9px] uppercase tracking-[0.16em] opacity-50">bientôt</span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="flex flex-col gap-3 border-t border-line p-4">
          <a
            href="/"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm text-muse transition hover:text-paper"
          >
            <Globe size={15} /> Site public <ArrowUpRight size={13} />
          </a>
          <div className="flex items-center gap-3 rounded-2xl bg-ink-raise px-3.5 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent font-display text-sm font-bold text-ink">
              {user?.name?.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-[11px] uppercase tracking-wider text-muse">{user?.role}</p>
            </div>
            <button onClick={onLogout} className="ml-auto text-muse transition hover:text-red-300" title="Déconnexion">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="px-5 pb-16 pt-20 lg:ml-64 lg:px-10">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}