export default function Loader({ full = false, label = 'Chargement' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 text-muse ${
        full ? 'min-h-screen w-full' : 'py-16'
      }`}
    >
      <div className="relative h-9 w-9">
        <div className="absolute inset-0 rounded-full border border-line" />
        <div className="absolute inset-0 animate-spin rounded-full border-t border-accent" style={{ animationDuration: '0.9s' }} />
      </div>
      <span className="text-xs uppercase tracking-[0.3em]">{label}</span>
    </div>
  );
}

export function StateBlock({ kind = 'empty', title, hint, children }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-ink-soft px-8 py-14 text-center">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-line text-muse">
        {kind === 'error' ? (
          <span className="text-lg">!</span>
        ) : (
          <span className="text-accent">◇</span>
        )}
      </div>
      <h3 className="font-display text-xl">{title}</h3>
      {hint ? <p className="mt-2 text-sm text-muse">{hint}</p> : null}
      {children}
    </div>
  );
}