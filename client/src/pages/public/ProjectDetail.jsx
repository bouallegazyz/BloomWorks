import { Suspense, lazy, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  MapPin,
  Building2,
  CalendarDays,
  Eye,
  Download,
  FileText,
  Box,
  Rotate3d,
  Sparkles,
} from 'lucide-react';
import { api } from '../../api/client.js';
import Navigation from '../../components/Navigation.jsx';
import Footer from '../../components/Footer.jsx';
import CustomCursor from '../../components/CustomCursor.jsx';
import Reveal, { RevealScale } from '../../components/Reveal.jsx';
import SectionLabel from '../../components/SectionLabel.jsx';
import StatCounter from '../../components/StatCounter.jsx';
import Seo from '../../components/Seo.jsx';
import Loader from '../../components/Loader.jsx';
import { ButtonLink } from '../../components/ui.jsx';
import Lightbox from '../../components/Viewers/Lightbox.jsx';
import {
  CATEGORY_LABELS,
  DESIGN_TYPE_LABELS,
  TOUR_TYPE_LABELS,
  VERSION_STATUS_LABELS,
  formatBytes,
  formatDistanceMeters,
} from '../../lib/media.js';
import { EASE } from '../../lib/motion.js';

const ModelViewer = lazy(() => import('../../components/Viewers/ModelViewer.jsx'));

// `_zoom` est ignore : le cadrage vient du bbox calcule ci-dessous.
const osmEmbed = (lat, lng, _zoom = 14) =>
  `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.02},${lat - 0.01},${lng + 0.02},${lat + 0.01}&layer=mapnik&marker=${lat},${lng}`;

export default function ProjectDetail() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [modelIndex, setModelIndex] = useState(0);

  useEffect(() => {
    setStatus('loading');
    api
      .get(`/api/public/projects/${slug}`)
      .then((res) => {
        setData(res.project);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, [slug]);

  if (status === 'loading') return <Loader full label="Chargement du projet" />;
  if (status === 'error' || !data) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
          <p className="font-display text-6xl font-bold text-muse/30">404</p>
          <h1 className="mt-4 font-display text-2xl">Projet introuvable</h1>
          <p className="mt-2 max-w-sm text-muse">Ce projet n&apos;existe pas ou n&apos;est pas encore publié.</p>
          <ButtonLink to="/" className="mt-8">Retour à l&apos;accueil</ButtonLink>
        </div>
      </div>
    );
  }

  const { project } = { project: data };
  const images = [
    ...(project.galleries ?? []).flatMap((g) => g.images ?? []),
  ];
  const modelSources = (project.models ?? []).map((m) => ({ url: m.file?.url, name: m.name, format: m.format }));
  const designModelUrls = (project.designs ?? []).flatMap((d) =>
    (d.versions ?? []).filter((v) => v.modelUrl).map((v) => ({ url: v.modelUrl, name: `${d.name} — s.${v.versionNumber}`, format: 'glb' })),
  );
  const allModels = modelSources.length ? modelSources : designModelUrls;

  return (
    <div className="relative">
      <Seo
        title={project.title}
        description={project.shortDescription || project.description}
        image={project.mainImage?.url}
        path={`/projets/${project.slug}`}
      />
      <div className="grain" />
      <CustomCursor />
      <Navigation />

      {/* HERO */}
      <section className="relative flex min-h-[92vh] items-end overflow-hidden">
        {project.mainImage?.url ? (
          <motion.img
            src={project.mainImage.url}
            alt={project.title}
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease: EASE }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-ink-soft via-ink to-ink" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/20" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 md:px-8">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
            className="flex items-center gap-2 text-sm uppercase tracking-[0.28em] text-accent"
          >
            {CATEGORY_LABELS[project.category] ?? 'Projet'}
            {project.publishedAt ? (
              <>
                <span className="text-line-strong">·</span>
                <span className="text-muse">{new Date(project.publishedAt).toLocaleDateString('fr-FR', { year: 'numeric' })}</span>
              </>
            ) : null}
          </motion.p>

          <div className="mt-5 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <h1 className="font-display text-[clamp(2.8rem,8vw,7rem)] font-medium leading-[0.98] tracking-tight">
              {project.title.split(' ').map((w, i) => (
                <span key={i} className="mr-[0.18em] inline-block">
                  <span className="block overflow-hidden">
                    <motion.span
                      initial={{ y: '110%' }}
                      animate={{ y: 0 }}
                      transition={{ duration: 1, ease: EASE, delay: 0.35 + i * 0.06 }}
                      className="block"
                    >
                      {w}
                    </motion.span>
                  </span>
                </span>
              ))}
            </h1>
            {allModels.length > 0 && (
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.7, ease: EASE }}
                href="#3d"
                data-cursor="3D"
                className="group inline-flex shrink-0 items-center gap-3 self-start rounded-full border border-accent/50 px-7 py-3.5 text-sm font-medium text-accent transition hover:bg-accent hover:text-ink lg:self-auto"
              >
                <Box size={17} />
                Explorer en 3D
                <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.a>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-line/60 pt-6 text-sm text-muse"
          >
            {project.location?.city && (
              <span className="flex items-center gap-2">
                <MapPin size={15} className="text-accent" /> {project.location.city}, {project.location.country}
              </span>
            )}
            {project.client && (
              <span className="flex items-center gap-2">
                <Building2 size={15} className="text-accent" /> {project.client}
              </span>
            )}
            <span className="flex items-center gap-2">
              <CalendarDays size={15} className="text-accent" /> {new Date(project.createdAt).toLocaleDateString('fr-FR')}
            </span>
            <span className="flex items-center gap-2">
              <Eye size={15} className="text-accent" /> {project.viewCount ?? 0} vues
            </span>
          </motion.div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionLabel index="A">Aperçu</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.05] tracking-tight">
                {project.shortDescription || 'Le projet en un regard.'}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <p className="text-lg leading-relaxed text-muse">{project.description}</p>
            {project.reference && <p className="mt-6 text-xs uppercase tracking-[0.3em] text-faded">Réf. {project.reference}</p>}
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-8 border-t border-line pt-12 md:grid-cols-4">
          <div>
            <p className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-medium">
              <StatCounter value={project.models?.length ?? 0} suffix="" />
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-muse">Modèles 3D</p>
          </div>
          <div>
            <p className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-medium">
              <StatCounter value={project.designs?.length ?? 0} suffix="" />
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-muse">Designs</p>
          </div>
          <div>
            <p className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-medium">
              <StatCounter value={images.length} suffix="" />
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-muse">Rendus</p>
          </div>
          <div>
            <p className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-medium">
              <StatCounter value={project.tours?.length ?? 0} suffix="" />
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-muse">Visites 360°</p>
          </div>
        </div>
      </section>

      {/* LOCATION, MAPPED */}
      {project.location && (
        <section id="carte" className="border-t border-line bg-ink-soft/40">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <SectionLabel index="B">Localisation</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.2rem,4.5vw,4rem)] font-medium tracking-tight">
                Localisé, <span className="font-serif italic text-accent">cartographié</span>
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
              <RevealScale>
                <iframe
                  title="Carte du projet"
                  src={osmEmbed(project.location.lat, project.location.lng, project.location.zoom ?? 14)}
                  className="h-[420px] w-full rounded-2xl border border-line grayscale-[0.4] contrast-[0.95]"
                  loading="lazy"
                />
              </RevealScale>
              <div className="flex flex-col">
                <Reveal>
                  <h3 className="font-display text-lg">Autour du projet</h3>
                  <p className="mt-1 text-sm text-muse">Points d&apos;intérêt à proximité.</p>
                </Reveal>
                <div className="mt-6 flex flex-col gap-2">
                  {(project.amenities ?? []).map((a, i) => (
                    <Reveal key={a.id ?? i} delay={i * 0.06}>
                      <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-ink-raise/60 px-5 py-4 transition-colors hover:border-accent/40">
                        <div className="flex items-center gap-3">
                          <Sparkles size={15} className="text-accent" />
                          <div>
                            <p className="text-sm font-medium">{a.name}</p>
                            <p className="text-xs text-muse">{a.category?.toLowerCase()}</p>
                          </div>
                        </div>
                        <span className="font-display text-sm text-accent">
                          {formatDistanceMeters(a.distanceMeters)}
                        </span>
                      </div>
                    </Reveal>
                  ))}
                  {(project.amenities ?? []).length === 0 && (
                    <p className="text-sm text-muse">{project.location.address || project.location.city}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3D EXPERIENCE */}
      {allModels.length > 0 && (
        <section id="3d" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-line bg-ink-soft md:aspect-[16/9] md:h-[72vh]">
            <Suspense fallback={<Loader label="Chargement du viewer 3D" />}>
              <ModelViewer
                modelUrl={allModels[modelIndex % allModels.length]?.url}
                autoRotate
              />
            </Suspense>
            {allModels.length > 1 && (
              <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
                {allModels.map((m, i) => (
                  <button
                    key={m.url}
                    onClick={() => setModelIndex(i)}
                    className={`rounded-full border px-4 py-1.5 text-xs backdrop-blur transition ${
                      i === modelIndex % allModels.length
                        ? 'border-accent bg-accent text-ink'
                        : 'border-line bg-ink/60 text-paper hover:border-accent/60'
                    }`}
                  >
                    {m.name.split('—')[0].trim()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ARCHITECTURE / DESIGNS */}
      {(project.designs ?? []).length > 0 && (
        <section className="border-t border-line bg-ink-soft/40">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <SectionLabel index="C">Architecture</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.2rem,4.5vw,4rem)] font-medium tracking-tight">
                Les <span className="font-serif italic text-accent">designs</span>
              </h2>
            </Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {(project.designs ?? []).map((d, i) => (
                <Reveal key={d.id ?? i} delay={i * 0.08}>
                  <article className="group h-full rounded-2xl border border-line bg-ink-raise/50 p-7 transition-colors hover:border-accent/40">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[11px] uppercase tracking-[0.28em] text-accent">
                          {DESIGN_TYPE_LABELS[d.type] ?? d.type}
                        </span>
                        <h3 className="mt-2 font-display text-2xl font-medium">{d.name}</h3>
                      </div>
                      <span className="font-display text-4xl font-medium text-muse/30">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-muse">{d.description}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {(d.versions ?? []).map((v) => (
                        <span
                          key={v.id ?? v.versionNumber}
                          className="rounded-full border border-line px-3 py-1 text-[11px] text-muse"
                          title={VERSION_STATUS_LABELS[v.status] ?? v.status}
                        >
                          s.{v.versionNumber} · {VERSION_STATUS_LABELS[v.status] ?? v.status}
                        </span>
                      ))}
                      {(d.versions ?? []).length === 0 && (
                        <span className="text-xs text-muse">Aucune version téléversée</span>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* INTERIORS */}
      {(project.interiors ?? []).length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionLabel index="D">Intérieurs</SectionLabel>
          <div className="mt-10 flex flex-col gap-16">
            {(project.interiors ?? []).map((it, i) => (
              <Reveal key={it.id ?? i} delay={i * 0.05}>
                <article className="grid items-center gap-8 lg:grid-cols-2">
                  <div className={`flex flex-col gap-3 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <h3 className="font-display text-2xl font-medium">{it.title}</h3>
                    <p className="max-w-md text-sm leading-relaxed text-muse">{it.description}</p>
                    {it.tour360Url && (
                      <ButtonLink to={it.tour360Url} external className="mt-2">Visite 360°</ButtonLink>
                    )}
                  </div>
                  <div className={`grid grid-cols-2 gap-3 ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
                    {(it.images ?? []).map((img, j) => (
                      <img
                        key={j}
                        src={img.url}
                        alt={`${it.title} — ${img.caption ?? ''}`}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-xl border border-line object-cover transition-transform duration-700 hover:scale-[1.02]"
                      />
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 360 EXPERIENCE */}
      {(project.tours ?? []).length > 0 && (
        <section className="border-t border-line bg-ink-soft/40">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <SectionLabel index="E">Expérience 360°</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.2rem,4.5vw,4rem)] font-medium tracking-tight">
                Entre <span className="font-serif italic text-accent">dans</span> le projet
              </h2>
            </Reveal>
            <div className="mt-14 grid gap-8 md:grid-cols-2">
              {(project.tours ?? []).map((t, i) => (
                <RevealScale key={t.id ?? i}>
                  <div className="overflow-hidden rounded-2xl border border-line bg-ink-raise/60">
                    {t.type === 'PANORAMA' && t.url ? (
                      <Suspense fallback={<Loader label="Chargement du panorama" />}>
                        <div className="h-72">
                          <TourLazy url={t.url} title={t.title} />
                        </div>
                      </Suspense>
                    ) : t.type === 'IFRAME' && t.url ? (
                      <iframe src={t.url} title={t.title} className="h-72 w-full" loading="lazy" allowFullScreen />
                    ) : (
                      <div className="flex h-72 flex-col items-center justify-center gap-3 bg-ink-soft text-muse">
                        <Rotate3d size={26} className="text-accent" />
                        <span className="text-sm">{t.title}</span>
                        {t.url && (
                          <ButtonLink to={t.url} external className="mt-2">Lancer la visite ({TOUR_TYPE_LABELS[t.type]})</ButtonLink>
                        )}
                      </div>
                    )}
                    <div className="px-6 py-4">
                      <p className="font-display font-medium">{t.title}</p>
                      {t.description ? <p className="mt-1 text-sm text-muse">{t.description}</p> : null}
                    </div>
                  </div>
                </RevealScale>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* BUILD QUALITY */}
      {(project.technologies ?? []).length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionLabel index="F">Qualité de construction</SectionLabel>
          <Reveal delay={0.05}>
            <h2 className="mt-6 font-display text-[clamp(2.2rem,4.5vw,4rem)] font-medium tracking-tight">
              Conçu <span className="font-serif italic text-accent">pour</span> durer
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(project.technologies ?? []).map((t, i) => (
              <RevealScale key={t.id ?? i} delay={i * 0.05}>
                <article className="group h-full rounded-2xl border border-line bg-ink-raise/50 p-6 transition-colors hover:border-accent/40">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/40 text-accent">
                    <Sparkles size={18} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-medium">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muse">{t.description}</p>
                  {(t.specifications ?? []).length > 0 && (
                    <ul className="mt-4 flex flex-col gap-1.5">
                      {t.specifications.map((s, j) => (
                        <li key={j} className="flex items-center gap-2 text-xs text-muse">
                          <span className="h-1 w-1 rounded-full bg-accent" /> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </RevealScale>
            ))}
          </div>
        </section>
      )}

      {/* GALLERY */}
      {images.length > 0 && (
        <section className="border-t border-line bg-ink-soft/40">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <SectionLabel index="G">Galerie</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.2rem,4.5vw,4rem)] font-medium tracking-tight">
                Dans <span className="font-serif italic text-accent">l&apos;image</span>
              </h2>
            </Reveal>
            <div className="mt-14 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
              {images.map((img, i) => (
                <RevealScale key={i} delay={(i % 3) * 0.06}>
                  <button
                    data-cursor="Zoom"
                    onClick={() => setLightboxIndex(i)}
                    className="group relative block w-full overflow-hidden rounded-xl border border-line"
                  >
                    <img
                      src={img.url}
                      alt={img.caption ?? `Visuel ${i + 1}`}
                      loading="lazy"
                      className="w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                    {img.caption && (
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent px-4 pb-3 pt-10 text-left text-xs text-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        {img.caption}
                      </span>
                    )}
                  </button>
                </RevealScale>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* DOCUMENTS */}
      {(project.documents ?? []).length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionLabel index="H">Documents</SectionLabel>
          <div className="mt-10 grid gap-3 md:grid-cols-2">
            {(project.documents ?? []).map((d, i) => (
              <Reveal key={d.id ?? i} delay={i * 0.05}>
                <a
                  href={d.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-4 rounded-xl border border-line bg-ink-raise/50 px-5 py-4 transition-colors hover:border-accent/40"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-accent">
                    <FileText size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{d.name}</p>
                    <p className="text-xs text-muse">
                      {d.version} · {d.type?.toUpperCase()} · {formatBytes(d.fileSize)}
                    </p>
                  </div>
                  <Download size={16} className="shrink-0 text-muse transition-colors group-hover:text-accent" />
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* IP Gallery categories footer CTA */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-5 py-24 text-center md:px-8">
          <Reveal>
            <p className="font-display text-[clamp(1.8rem,4vw,3rem)] font-medium tracking-tight">
              Un projet qui vous <span className="font-serif italic text-accent">inspire</span> ?
            </p>
          </Reveal>
          <Reveal delay={0.1} className="mt-8">
            <Link to="/" className="group inline-flex items-center gap-2 text-sm text-muse transition hover:text-paper">
              Voir d&apos;autres projets
              <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </div>
      </section>

      <Footer />

      {lightboxIndex !== null && (
        <Lightbox
          images={images}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          setIndex={setLightboxIndex}
        />
      )}
    </div>
  );
}

const TourLazy = lazy(() => import('../../components/Viewers/TourViewer.jsx'));