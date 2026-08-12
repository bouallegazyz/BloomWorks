import { useEffect, useState } from 'react';
import { motion, AnimatePresence, animate } from 'framer-motion';
import { EASE } from '../lib/motion.js';
import BloomworksLogo from './BloomworksLogo.jsx';

export default function Preloader() {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 1.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () =>
        setTimeout(() => {
          setDone(true);
        }, 350),
    });
    return () => controls.stop();
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <div className="flex flex-col items-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="flex items-center justify-center"
            >
              <BloomworksLogo size={90} showText={true} />
            </motion.p>
            <div className="mt-6 h-px w-40 overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-accent"
                style={{ width: `${count}%` }}
              />
            </div>
            <span className="mt-4 font-display text-xs tracking-[0.3em] text-muse">
              {String(count).padStart(3, '0')}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}