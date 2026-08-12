export default function Marquee({ items = [], className = '', separator = '✦' }) {
  const row = [...items, ...items];
  return (
    <div className="group overflow-hidden">
      <div className={`flex w-max animate-marquee items-center gap-8 whitespace-nowrap pr-8 group-hover:[animation-play-state:paused] ${className}`}>
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8">
            <span className="font-display text-[clamp(2.2rem,5.5vw,5rem)] font-medium leading-none tracking-tight text-paper/90">
              {item}
            </span>
            <span className="text-2xl text-accent">{separator}</span>
          </span>
        ))}
      </div>
    </div>
  );
}