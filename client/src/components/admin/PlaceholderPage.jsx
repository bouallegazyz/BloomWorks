import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { StateBlock } from '../Loader.jsx';

/**
 * Écran d'attente d'une section du back-office dont l'API existe déjà mais
 * dont l'interface de gestion reste à construire. Affiche un état vide propre
 * plutôt qu'une page blanche ou un 404.
 */
export default function PlaceholderPage({ icon: Icon, title, description, endpoint, features = [] }) {
  return (
    <div>
      <header className="mb-8 flex items-start gap-4">
        {Icon ? (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-accent">
            <Icon size={18} />
          </span>
        ) : null}
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muse">{description}</p>
        </div>
      </header>

      <StateBlock
        title="Écran en préparation"
        hint="La gestion de cette ressource arrive dans une prochaine étape."
      >
        {features.length > 0 ? (
          <ul className="mt-6 flex flex-col gap-2 text-left">
            {features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-sm text-muse">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                {feature}
              </li>
            ))}
          </ul>
        ) : null}

        <Link
          to="/admin/projets"
          className="mt-7 inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-accent hover:text-accent"
        >
          Aller aux projets <ArrowUpRight size={14} />
        </Link>

        {endpoint ? (
          <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-faded">API disponible · {endpoint}</p>
        ) : null}
      </StateBlock>
    </div>
  );
}
