import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Seo from '../../components/Seo.jsx';
import BloomworksLogo from '../../components/BloomworksLogo.jsx';
import { EASE } from '../../lib/motion.js';
import { homeForRole } from '../../lib/roles.js';

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export default function Login() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  if (user) return <Navigate to={homeForRole(user.role)} replace />;

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const account = await login(values.email, values.password);
      toast('Bon retour');
      navigate(homeForRole(account.role));
    } catch (err) {
      toast(err.message || 'Connexion impossible', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <Seo title="Espace professionnel" robots="noindex" />
      <div className="grain" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.05] blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <div className="flex justify-center">
            <BloomworksLogo size={80} />
          </div>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">Espace professionnel</h1>
          <p className="mt-2 text-sm text-muse">Connectez-vous pour gérer vos projets.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 rounded-2xl border border-line bg-ink-soft/70 p-7 backdrop-blur">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-muse">Email</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faded" />
              <input
                type="email"
                autoComplete="email"
                placeholder="vous@agence.fr"
                className="field pl-10"
                {...register('email')}
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-muse">Mot de passe</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faded" />
              <input
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="field pl-10"
                {...register('password')}
              />
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-medium text-accent-ink transition hover:bg-paper disabled:opacity-60"
          >
            {submitting ? <Loader2 size={17} className="animate-spin" /> : 'Se connecter'}
          </button>
          <p className="mt-1 text-center text-[11px] text-faded">Comptes créés via le script de seed.</p>
        </form>
      </motion.div>
    </div>
  );
}