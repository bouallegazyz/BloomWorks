import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { EASE } from '../../lib/motion.js';

export default function Lightbox({ images, index, onClose, setIndex }) {
  const [loading, setLoading] = useState(true);

  const go = useCallback(
    (dir) => {
      setLoading(true);
      setIndex((i) => (i + dir + images.length) % images.length);
    },
    [images.length, setIndex],
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  const current = images[index];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/95 backdrop-blur-sm"
        onClick={onClose}
        onKeyDown={() => {}}
      >
        <button
          className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-line text-muse transition hover:border-paper hover:text-paper"
          onClick={onClose}
          aria-label="Fermer"
        >
          <X size={18} />
        </button>

        {images.length > 1 && (
          <>
            <button
              className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line text-muse transition hover:border-accent hover:text-accent"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              aria-label="Précédent"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line text-muse transition hover:border-accent hover:text-accent"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              aria-label="Suivant"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        <motion.figure
          key={current?.url ?? index}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="relative max-h-[86vh] max-w-[92vw]"
          onClick={(e) => e.stopPropagation()}
        >
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center text-muse">
              <div className="h-9 w-9 animate-spin rounded-full border border-line border-t-accent" />
            </div>
          )}
          <img
            src={current?.url}
            alt={current?.caption ?? 'Visuel'}
            onLoad={() => setLoading(false)}
            className="max-h-[86vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
          {current?.caption ? (
            <figcaption className="mt-4 text-center text-sm text-muse">{current.caption}</figcaption>
          ) : null}
        </motion.figure>

        {images.length > 1 && (
          <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-display text-sm tracking-[0.3em] text-muse">
            {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </span>
        )}
      </motion.div>
    </AnimatePresence>
  );
}