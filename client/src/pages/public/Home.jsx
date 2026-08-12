import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { api } from '../../api/client.js';
import Navigation from '../../components/Navigation.jsx';
import Footer from '../../components/Footer.jsx';
import CustomCursor from '../../components/CustomCursor.jsx';
import Preloader from '../../components/Preloader.jsx';
import Reveal from '../../components/Reveal.jsx';
import SectionLabel from '../../components/SectionLabel.jsx';
import Marquee from '../../components/Marquee.jsx';
import ProjectCard from '../../components/ProjectCard.jsx';
import StatCounter from '../../components/StatCounter.jsx';
import Seo from '../../components/Seo.jsx';
import { ButtonLink } from '../../components/ui.jsx';
import { EASE } from '../../lib/motion.js';

const HERO_WORDS = ['Façonner', 'la ville', 'de', 'demain', '.'];

function HeroLines() {
  return (
    <h1 className="font-display font-medium leading-[0.95] tracking-tight text-[clamp(3rem,9.5vw,8.5rem)]">
      {HERO_WORDS.map((w, i) => (
        <span key={i} className="block overflow-hidden">
          <motion.span
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 1 + i * 0.09 }}
            className={`block ${w.startsWith('.') ? 'inline-block text-accent' : ''}`}
          >
            {w === '.' ? <span className="text-accent">·</span> : w === 'demain' ? (
              <span>
                demain
              </span>
            ) : (
              w
            )}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/public/projects')
      .then((res) => setProjects(res.items ?? []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  const featured = projects.slice(0, 3);
  const others = projects.slice(3);

  return (
    <div className="relative">
      <Seo
        description="Découvrez des projets urbains et immobiliers en exploration 3D immersive, visites 360°, plans et caractéristiques techniques."
      />
      <div className="grain" />
      <CustomCursor />
      <Preloader />
      <Navigation />

      <main>
        <section className="relative flex min-h-screen flex-col justify-end overflow-hidden px-5 pb-10 pt-28 md:px-8">
          {/* Background building image */}
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 0.25, scale: 1 }}
            transition={{ duration: 1.5, ease: EASE, delay: 0.5 }}
            className="absolute inset-0 z-0"
          >
            <img
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80"
              alt=""
              className="h-full w-full object-cover object-center"
            />
            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/60 to-ink" />
          </motion.div>

          <div className="pointer-events-none absolute right-[-10%] top-[8%] h-[60vmin] w-[60vmin] rounded-full bg-accent/[0.07] blur-[120px]" />
          <div className="pointer-events-none absolute left-[8%] top-[30%] h-[40vmin] w-[40vmin] rounded-full border border-line" />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 2.6 }}
            className="absolute inset-0 z-0"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />
          </motion.div>

          <HeroLines />

          <div className="mt-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 1.7 }}
              className="max-w-md text-base leading-relaxed text-muse md:text-lg"
            >
              Bloomworks donne vie aux projets urbains et immobiliers&nbsp;: plans, modèles 3D,
              visites virtuelles et caractéristiques — réunis dans une expérience immersive.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 1.9 }}
              className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-muse"
            >
              <span>Explorez</span>
              <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} className="text-accent">
                <ArrowDown size={18} />
              </motion.span>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <div className="grid grid-cols-2 gap-y-12 border-b border-line pb-16 md:grid-cols-4">
            <StatCell label="Projets publiés" value={projects.length} suffix="" />
            <StatCell label="Modèles 3D" value={loading ? 0 : 3} suffix="+" />
            <StatCell label="Visites 360°" value="∞" suffix="" />
            <StatCell label="Design & Build" value="Premium" suffix="" />
          </div>
        </section>

        <section id="projets" className="border-t border-line bg-ink-soft/40">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
              <div>
                <SectionLabel index="01">Sélection</SectionLabel>
                <Reveal delay={0.05}>
                  <h2 className="mt-6 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-tight">
                    Projets <span className="font-serif italic text-accent">choisis</span>
                  </h2>
                </Reveal>
              </div>
              <Reveal delay={0.15}>
                <button
                  onClick={() => document.getElementById('tous')?.scrollIntoView({ behavior: 'smooth' })}
                  className="group flex items-center gap-2 text-sm text-muse transition hover:text-paper"
                >
                  Tous les projets
                  <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </Reveal>
            </div>

            {loading ? (
              <div className="grid gap-10 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-white/5" />
                ))}
              </div>
            ) : (
              <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">
                {featured.map((p, i) => (
                  <ProjectCard key={p.id} project={p} index={i} className={i === 0 ? 'md:col-span-2 md:row-span-2' : ''} />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="border-y border-line py-10">
          <Marquee items={['Architecture', 'Urbanisme', 'Modélisation 3D', 'Paysage', 'Intérieurs', 'Visites 360°']} />
        </section>

        <section id="tous" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionLabel index="02">Tous les projets</SectionLabel>
          {others.length > 0 && (
            <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {others.map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i} />
              ))}
            </div>
          )}
          {!loading && projects.length === 0 && (
            <p className="mt-14 text-muse">Aucun projet publié pour le moment.</p>
          )}
        </section>

        <section id="studio" className="border-t border-line bg-ink-soft/40">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 md:grid-cols-2 md:px-8">
            <div>
              <SectionLabel index="03">Studio</SectionLabel>
              <Reveal delay={0.05}>
                <h2 className="mt-6 font-display text-[clamp(2.2rem,4.5vw,4rem)] font-medium leading-[1.05] tracking-tight">
                  De la vision <span className="font-serif italic text-accent">au</span> bâti
                </h2>
              </Reveal>
            </div>
            <div className="flex flex-col gap-8">
              {[
                ['01', 'Vision', 'Traduction des ambitions du projet en concepts urbains et programmes architecturaux.'],
                ['02', 'Conception', 'Maquettes 3D, plans et rendus itératifs, validés par étapes.'],
                ['03', 'Réalisation', 'Caractéristiques techniques, matériaux et documentation de référence.'],
              ].map(([num, title, text], i) => (
                <Reveal key={num} delay={i * 0.08}>
                  <div className="group flex gap-6 border-b border-line pb-8">
                    <span className="font-display text-sm text-accent">{num}</span>
                    <div>
                      <h3 className="font-display text-xl font-medium">{title}</h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-muse">{text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-28 text-center md:px-8">
          <Reveal>
            <h2 className="mx-auto max-w-3xl font-display text-[clamp(2rem,5vw,4rem)] font-medium leading-[1.05] tracking-tight">
              Votre projet mérite <span className="font-serif italic text-accent">d'être vécu</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-6 max-w-xl text-muse">
              Modèles 3D, visites 360°, plans et documents — une vitrine unique pour vos futurs habitants.
            </p>
          </Reveal>
          <Reveal delay={0.2} className="mt-10">
            <ButtonLink to="/connexion">Espace professionnel</ButtonLink>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function StatCell({ label, value, suffix }) {
  return (
    <div>
      <Reveal>
        <p className="font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-none tracking-tight">
          {typeof value === 'number' && !Number.isNaN(Number(value)) ? (
            <StatCounter value={Number(value)} suffix={suffix} />
          ) : (
            <>
              {value}
              {suffix}
            </>
          )}
        </p>
        <p className="mt-3 text-[11px] uppercase tracking-[0.28em] text-muse">{label}</p>
      </Reveal>
    </div>
  );
}