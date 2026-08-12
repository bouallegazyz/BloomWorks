import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Reveal from './Reveal.jsx';
import BloomworksLogo from './BloomworksLogo.jsx';

export default function Footer() {
  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 md:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <BloomworksLogo size={80} />
              <p className="mt-4 max-w-sm text-sm text-muse">
                Plateforme de présentation, gestion et visualisation de projets urbains et immobiliers.
              </p>
            </div>
            <nav className="flex flex-col gap-2 text-sm text-muse">
              <Link to="/" className="transition hover:text-paper">Projets</Link>
              <Link to="/connexion" className="transition hover:text-paper">Espace pro</Link>
              <Link to="/admin" className="transition hover:text-paper">Administration</Link>
            </nav>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-14 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-faded md:flex-row">
            <span>© {new Date().getFullYear()} Bloomworks. Tous droits réservés.</span>
            <span className="flex items-center gap-2">
              Conçu pour la ville de demain
              <ArrowUpRight size={13} className="text-accent" />
            </span>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}