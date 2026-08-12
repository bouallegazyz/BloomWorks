import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { EASE } from '../lib/motion.js';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => dismiss(id), 4200);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ toast: push, dismiss }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="pointer-events-auto flex items-center gap-3 rounded-full border border-line bg-ink-raise/95 py-2.5 pl-4 pr-3 text-sm text-paper shadow-2xl backdrop-blur"
            >
              {t.type === 'success' ? (
                <CheckCircle2 size={18} className="text-accent" />
              ) : (
                <AlertCircle size={18} className="text-red-400" />
              )}
              <span className="max-w-md">{t.message}</span>
              <button
                onClick={() => dismiss(t.id)}
                className="ml-1 rounded-full p-1 text-muse transition hover:text-paper"
                aria-label="Fermer"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast doit etre utilise dans <ToastProvider>');
  return ctx;
};