import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 350, damping: 30, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 350, damping: 30, mass: 0.6 });
  const [label, setLabel] = useState('');

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    setEnabled(fine);
    if (!fine) return undefined;

    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target;
      const marker = t?.closest?.('[data-cursor]');
      setLabel(marker?.getAttribute('data-cursor') ?? '');
      document.body.classList.toggle('cursor-none-ish', false);
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, [x, y]);

  if (!enabled) return null;

  const grow = label ? 'h-24 w-24' : 'h-8 w-8';
  return (
    <motion.div
      style={{ x: springX, y: springY }}
      className="pointer-events-none fixed left-0 top-0 z-[90] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
    >
      <motion.div
        animate={{ height: label ? 96 : 28, width: label ? 96 : 28 }}
        transition={{ duration: 0.35 }}
        className={`flex items-center justify-center rounded-full border border-accent/70 ${
          grow
        }`}
      >
        {label ? (
          <span className="px-2 text-center font-display text-[10px] uppercase tracking-widest text-accent">
            {label}
          </span>
        ) : (
          <span className="h-0.5 w-0.5 rounded-full bg-accent" />
        )}
      </motion.div>
    </motion.div>
  );
}