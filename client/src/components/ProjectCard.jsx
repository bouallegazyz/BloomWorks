import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Reveal from './Reveal.jsx';
import { CATEGORY_LABELS } from '../lib/media.js';

export default function ProjectCard({ project, index = 0, className = '' }) {
  const img = project.mainImage?.url;
  return (
    <Reveal delay={(index % 3) * 0.08} className={className}>
      <Link
        to={`/projets/${project.slug}`}
        className="group relative block"
        data-cursor="Voir"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-ink-soft">
          {img ? (
            <img
              src={img}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1200ms] [transform:scale(1.02)] group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-4xl text-muse/40">
              {project.title.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-90" />
          <span className="absolute left-4 top-4 rounded-full border border-line bg-ink/60 px-3 py-1 text-[11px] uppercase tracking-wider text-paper backdrop-blur">
            {CATEGORY_LABELS[project.category] ?? project.category}
          </span>
          <span className="absolute right-4 top-4 font-display text-xs text-muse">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-medium tracking-tight transition-colors group-hover:text-accent md:text-2xl">
              {project.title}
            </h3>
            <p className="mt-1 text-sm text-muse">
              {project.location?.city}
              {project.location?.city && project.client ? ' · ' : ''}
              {project.client}
            </p>
          </div>
          <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
            <ArrowUpRight size={17} className="translate-y-0 -translate-x-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}