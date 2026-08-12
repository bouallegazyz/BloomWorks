import Reveal from './Reveal.jsx';

export default function SectionLabel({ index, children, className = '' }) {
  return (
    <Reveal className={className}>
      <div className="flex items-center gap-3">
        {index ? <span className="font-display text-xs text-accent">{index}/</span> : null}
        <span className="h-px w-10 bg-line-strong" />
        <span className="text-[11px] font-medium uppercase tracking-[0.34em] text-muse">{children}</span>
      </div>
    </Reveal>
  );
}