import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { EASE } from '../lib/motion.js';
import BloomworksLogo from './BloomworksLogo.jsx';

const NAV = [
  { label: 'Projets', to: '/#projets' },
  { label: 'Studio', to: '/#studio' },
];

const ADMIN_LINKS = [{ label: 'Administration', to: '/admin' }];

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isAdminArea = pathname.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = [...NAV, ...(isAdminArea || pathname === '/projets/' ? ADMIN_LINKS : [])];

  const goToHash = (href) => {
    if (href.startsWith('/#')) {
      const [, hash] = href.split('#');
      if (pathname === '/') {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = `/#${hash}`;
      }
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.4 }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? 'glass border-b border-line' : 'bg-transparent'
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
          <Link to="/" className="group flex h-24 items-center overflow-hidden md:h-28">
            <BloomworksLogo size={100} />
          </Link>

          <div className="hidden items-center gap-9 md:flex">
            {links.map((l) =>
              l.to.startsWith('/#') ? (
                <button
                  key={l.label}
                  onClick={() => goToHash(l.to)}
                  className="group relative text-sm text-muse transition-colors hover:text-paper"
                >
                  {l.label}
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
                </button>
              ) : (
                <Link
                  key={l.label}
                  to={l.to}
                  className="group relative text-sm text-muse transition-colors hover:text-paper"
                >
                  {l.label}
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
                </Link>
              ),
            )}
            <Link
              to="/connexion"
              className="group flex items-center gap-1.5 rounded-full border border-line px-5 py-2 text-sm transition-all hover:border-accent hover:text-accent"
            >
              Espace pro
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-40 flex flex-col items-start justify-center gap-8 bg-ink px-8"
          >
            {NAV.map((l, i) => (
              <motion.button
                key={l.label}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: EASE, delay: i * 0.08 }}
                onClick={() => {
                  setOpen(false);
                  goToHash(l.to);
                }}
                className="font-display text-5xl font-medium tracking-tight text-paper"
              >
                {l.label}
                <span className="ml-3 align-super text-xs text-accent">{i + 1}</span>
              </motion.button>
            ))}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.18 }}
              className="mt-4 flex flex-col gap-3"
            >
              <Link to="/connexion" className="text-lg text-muse">
                Espace pro
              </Link>
              {!isAdminArea && (
                <Link to="/admin" className="text-lg text-muse">
                  Administration
                </Link>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}