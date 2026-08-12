export function StatusBadge({ status }) {
  const palettes = {
    DRAFT: 'border-line text-muse',
    IN_PROGRESS: 'border-blue-400/50 text-blue-300',
    REVIEW: 'border-amber-400/50 text-amber-300',
    IN_REVIEW: 'border-amber-400/50 text-amber-300',
    CHANGES_REQUESTED: 'border-orange-400/50 text-orange-300',
    APPROVED: 'border-emerald-400/50 text-emerald-300',
    PUBLISHED: 'border-accent bg-accent/10 text-accent',
    ARCHIVED: 'border-line text-faded',
  };
  const labels = {
    DRAFT: 'Brouillon',
    IN_PROGRESS: 'En cours',
    REVIEW: 'En revue',
    IN_REVIEW: 'En revue',
    CHANGES_REQUESTED: 'Modifications demandées',
    APPROVED: 'Approuvé',
    PUBLISHED: 'Publié',
    ARCHIVED: 'Archivé',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${palettes[status] ?? palettes.DRAFT}`}>
      <span className="h-1 w-1 rounded-full bg-current" />
      {labels[status] ?? status}
    </span>
  );
}

export function Field({ label, hint, children, required }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-xs font-medium uppercase tracking-[0.18em] text-muse">
        <span>
          {label} {required ? <span className="text-accent">*</span> : null}
        </span>
        {hint ? <span className="normal-case tracking-normal text-faded">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

export function Input(props) {
  return <input className="field" {...props} />;
}

export function Textarea(props) {
  return <textarea className="field min-h-28 resize-y" {...props} />;
}

export function Select({ children, ...props }) {
  return (
    <select className="field appearance-none" {...props}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-sm text-muse"
    >
      <span
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-white/10'}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-4 bg-ink' : 'translate-x-0.5'
          }`}
        />
      </span>
      {label}
    </button>
  );
}

export function ActionButton({ tone = 'default', className = '', children, ...props }) {
  const tones = {
    default: 'border-line text-paper hover:border-accent hover:text-accent',
    accent: 'border-accent bg-accent text-ink hover:bg-paper',
    danger: 'border-red-400/40 text-red-300 hover:bg-red-400/10',
  };
  return (
    <button
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}