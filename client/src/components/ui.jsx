import { Link } from 'react-router-dom';
import { Loader2, ArrowUpRight } from 'lucide-react';

const base =
  'group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50';

export function ButtonPrimary({ children, className = '', loading = false, ...props }) {
  return (
    <button
      className={`${base} bg-accent text-accent-ink hover:bg-paper ${className}`}
      disabled={loading}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : children}
      {!loading && <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
    </button>
  );
}

export function ButtonGhost({ children, className = '', ...props }) {
  return (
    <button
      className={`${base} border border-line text-paper hover:border-accent hover:text-accent ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({ to, children, className = '', external = false }) {
  const cls = `group inline-flex items-center gap-2 text-sm font-medium text-paper transition-colors hover:text-accent ${className}`;
  if (external) {
    return (
      <a href={to} target="_blank" rel="noreferrer" className={cls}>
        {children}
        <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    );
  }
  return (
    <Link to={to} className={cls}>
      {children}
      <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}