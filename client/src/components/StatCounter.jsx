import { useEffect, useRef, useState } from 'react';
import { useInView, animate } from 'framer-motion';

export default function StatCounter({ value = 0, prefix = '', suffix = '', decimals = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (!inView) return undefined;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) =>
        setDisplay(
          v
            .toLocaleString('fr-FR', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
            .replace(/\u202f|\u00a0/g, ' '),
        ),
    });
    return () => controls.stop();
  }, [inView, value, decimals]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}