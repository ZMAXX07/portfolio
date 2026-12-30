import { useEffect } from 'react';
import { Link, useLocation, useRoute } from 'wouter';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { getNextProject, getPrevProject, getProjectBySlug, PROJECTS } from '../data/projects';
import { SchematicPlate } from '../components/ui/SchematicPlate';
import { ArchitectureFlow } from '../components/ui/ArchitectureFlow';
import { scrollToTarget } from '../lib/scroll';
import { NotFoundPage } from './NotFoundPage';

/**
 * USV-01 Command Carrier — Mission Dossier Page (/work/:slug).
 * Unified graphite/surface/grid system matching LOC-02 through LOC-06.
 */
export function ProjectCaseStudy() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute('/work/:slug');
  const slug = params?.slug ?? '';
  const project = getProjectBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (project) {
      document.title = `MSN-${project.index} ${project.title} — Aslam Hussain | Player 01`;
    }
  }, [project]);

  // Keyboard ArrowLeft / ArrowRight navigation between mission dossiers
  useEffect(() => {
    if (!project) return;
    const prev = getPrevProject(project.slug);
    const next = getNextProject(project.slug);
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') setLocation(`/work/${prev.slug}`);
      else if (e.key === 'ArrowRight') setLocation(`/work/${next.slug}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, setLocation]);

  if (!project) {
    return <NotFoundPage />;
  }

  const next = getNextProject(project.slug);
  const prev = getPrevProject(project.slug);
  const totalCount = String(PROJECTS.length).padStart(2, '0');

  const returnToHangar = () => {
    setLocation('/');
    window.setTimeout(() => scrollToTarget('#work'), 120);
  };

  return (
    <article className="min-h-[100svh] bg-void">
      {/* ── BAND 1: DARK GUNMETAL MISSION HEADER ── */}
      <header className="relative bg-void pt-24 pb-16 sm:pt-28 lg:pb-20">
        <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-grid pb-4 font-mono text-[11px] tracking-[0.14em] uppercase">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-4">
              <Link href="/" className="link-editorial text-ink-secondary hover:text-ink-primary">
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Bridge</span>
              </Link>
              <span className="text-grid" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={returnToHangar}
                className="link-editorial text-sage hover:text-signal cursor-pointer uppercase"
              >
                <span>Mission Hangar</span>
              </button>
            </nav>

            <div className="flex items-center gap-3">
              <span className="h-2 w-2 bg-signal" aria-hidden="true" />
              <span className="font-tabular text-ink-primary">
                MSN-{project.index} / {totalCount}
              </span>
              <span className="hidden sm:inline text-grid">//</span>
              <span className={`hidden sm:inline ${project.detailsPending ? 'text-ink-muted' : 'text-sage'}`}>
                {project.liveUrl ? 'LIVE DEPLOY' : project.detailsPending ? 'SPEC PENDING' : 'VERIFIED'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-mono text-xs tracking-[0.16em] text-signal uppercase">
                {project.category} // {project.subtitle}
              </p>
              <h1 className="font-display text-[clamp(3rem,8vw,6.75rem)] font-extrabold leading-[0.86] tracking-[0.01em] text-ink-primary uppercase">
                {project.title}
              </h1>
              <p className="max-w-3xl font-sans text-lg leading-[1.65] text-ink-secondary pt-2">
                {project.overview}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clip-cut inline-flex min-h-[50px] items-center gap-2 bg-signal px-7 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase hover:bg-signal-hi transition-colors"
                >
                  <span>Launch Live</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[50px] items-center gap-2 border border-grid bg-surface px-5 py-3 font-mono text-xs tracking-[0.12em] text-ink-primary uppercase hover:border-signal hover:text-signal transition-colors"
                >
                  <span>Source Code</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
              )}
              {!project.liveUrl && !project.githubUrl && (
                <span className="border border-grid bg-surface px-4 py-2.5 font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                  External Links Unavailable
                </span>
              )}
            </div>
          </div>

          {project.detailsPending && project.missingDetailsNote && (
            <div className="mt-8 border border-grid border-l-4 border-l-signal bg-surface px-5 py-4 font-mono text-xs leading-relaxed text-ink-secondary">
              <span className="mr-2 uppercase tracking-[0.12em] text-signal">INTEL NOTICE:</span>
              {project.missingDetailsNote}
            </div>
          )}

          {/* Schematic Hero Plate */}
          <div className="mt-10 border border-grid">
            <SchematicPlate
              variant={project.plateVariant}
              index={project.index}
              title={project.title}
              aspect="wide"
              conceptual={project.detailsPending}
            />
          </div>
          <p className="mt-3 font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
            {project.architectureCaption}
          </p>

          {project.highlights && (
            <div className="mt-10 grid grid-cols-2 gap-px border border-grid bg-grid sm:grid-cols-4">
              {project.highlights.map((h) => (
                <div key={h.label} className="bg-surface p-6">
                  <p className="font-display text-4xl font-extrabold text-signal font-tabular leading-none">
                    {h.value}
                  </p>
                  <p className="mt-2 font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                    {h.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* ── BAND 2: HULL SLATE BRIEFING SHEET (#0C1118) ── */}
      <section className="relative border-t border-grid bg-surface text-ink-primary py-20 sm:py-24">
        <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16 space-y-16">
          {/* Problem & Approach */}
          <div className="grid grid-cols-1 gap-10 border-b border-grid pb-14 md:grid-cols-2 lg:gap-16">
            <div className="space-y-4">
              <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-signal uppercase">
                01 // Problem Statement
              </p>
              <p className="font-sans text-lg leading-[1.68] text-ink-secondary">
                {project.problem}
              </p>
            </div>

            <div className="space-y-4">
              <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-sage uppercase">
                02 // Solution &amp; Approach
              </p>
              <p className="font-sans text-lg leading-[1.68] text-ink-primary">
                {project.approach}
              </p>
            </div>
          </div>

          {/* Key Features Ledger */}
          <div>
            <p className="mb-6 font-mono text-[11px] font-semibold tracking-[0.16em] text-signal uppercase">
              03 // {project.detailsPending ? 'Workflow Scope (Spec Pending)' : 'Verified Key Features'}
            </p>
            <ol className="divide-y divide-grid border-y border-grid">
              {project.features.map((feat, i) => (
                <li key={feat} className="grid grid-cols-12 items-baseline gap-4 py-5">
                  <span className="col-span-2 sm:col-span-1 font-mono text-xs font-semibold text-signal font-tabular">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="col-span-10 sm:col-span-11 font-display text-2xl font-bold uppercase text-ink-primary">
                    {feat}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Technology Stack & Rationale */}
          <div className="space-y-6">
            <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-sage uppercase">
              04 // Technology Stack &amp; Rationale
            </p>

            {project.techStack.length > 0 ? (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="border border-grid bg-void px-3.5 py-1.5 font-mono text-xs text-ink-primary uppercase"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {project.techRationale.length > 0 && (
                  <div className="grid grid-cols-1 gap-x-10 gap-y-6 border-t border-grid pt-6 md:grid-cols-2">
                    {project.techRationale.map((item) => (
                      <div key={item.name} className="border-l-2 border-sage pl-4 space-y-1">
                        <p className="font-mono text-xs font-semibold text-sage uppercase tracking-[0.1em]">
                          {item.name}
                        </p>
                        <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                          {item.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="border-l-2 border-signal bg-void p-6 font-mono text-xs leading-relaxed text-ink-muted">
                Verified technology stack details are currently unavailable for {project.title} and will be populated once confirmed directly from the repository.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── BAND 3: RAISED CONSOLE DECK (#121A24) ── */}
      <section className="relative border-t border-grid bg-elevated text-ink-primary py-20 sm:py-24">
        <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16 space-y-14">
          {/* Architecture Flow */}
          <div className="space-y-6">
            <p className="font-mono text-[11px] tracking-[0.16em] text-signal uppercase">
              05 // {project.detailsPending ? 'Conceptual Workflow' : 'System Architecture Pipeline'}
            </p>
            <ArchitectureFlow nodes={project.architectureFlow} />
          </div>

          {/* Contribution & Challenges */}
          <div className="grid grid-cols-1 gap-10 border-t border-grid pt-12 lg:grid-cols-2 lg:gap-14">
            <div className="space-y-5">
              <p className="font-mono text-[11px] tracking-[0.16em] text-signal uppercase">
                06 // Contribution &amp; Implementation
              </p>
              <ul className="space-y-3.5">
                {project.contribution.map((item) => (
                  <li key={item} className="flex items-start gap-3 font-sans text-base leading-relaxed text-ink-secondary">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-signal" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <p className="font-mono text-[11px] tracking-[0.16em] text-sage uppercase">
                07 // Technical Challenges &amp; Solutions
              </p>
              {project.challenges.length > 0 ? (
                <div className="space-y-4">
                  {project.challenges.map((item, idx) => (
                    <div key={idx} className="border-l-2 border-sage bg-void p-5 space-y-2">
                      <p className="font-sans text-sm font-semibold text-ink-primary">
                        {item.challenge}
                      </p>
                      <p className="font-sans text-sm leading-relaxed text-sage">
                        → {item.solution}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-grid bg-void p-5 font-mono text-xs leading-relaxed text-ink-muted">
                  Specific implementation challenges and engineering trade-offs will be documented here once repository details are supplied.
                </div>
              )}
            </div>
          </div>

          {/* Outcomes & Mission Links */}
          <div className="grid grid-cols-1 gap-10 border-t border-grid pt-12 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-mono text-[11px] tracking-[0.16em] text-signal uppercase">
                08 // Outcomes &amp; Verified Details
              </p>
              <ul className="space-y-3">
                {project.outcomes.map((item) => (
                  <li key={item} className="flex items-start gap-3 font-sans text-base leading-relaxed text-ink-secondary">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-sage" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-4 border border-grid bg-void p-6">
              <p className="font-mono text-[11px] tracking-[0.16em] text-ink-primary uppercase">
                09 // Mission Links
              </p>
              <div className="space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-grid pb-3">
                  <span className="text-ink-muted uppercase">Live Demo</span>
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-signal hover:text-signal-hi"
                    >
                      <span>Launch</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-ink-muted">Unavailable</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted uppercase">GitHub Repo</span>
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-signal hover:text-signal-hi"
                    >
                      <span>Source</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-ink-muted">Unavailable</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 4: PREV / NEXT MISSION SWITCHER ── */}
      <nav aria-label="Mission dossier navigation" className="border-t border-grid bg-void">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-grid md:grid-cols-2 md:divide-x md:divide-y-0">
          <Link
            href={`/work/${prev.slug}`}
            className="group flex flex-col gap-3 px-6 py-10 transition-colors hover:bg-surface sm:px-10"
          >
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase group-hover:text-sage">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Previous // MSN-{prev.index}</span>
            </span>
            <h3 className="font-display text-3xl font-extrabold uppercase text-ink-primary group-hover:text-sage sm:text-4xl">
              {prev.title}
            </h3>
            <p className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
              {prev.category}
            </p>
          </Link>

          <Link
            href={`/work/${next.slug}`}
            className="group flex flex-col gap-3 px-6 py-10 text-left transition-colors hover:bg-surface sm:px-10 md:items-end md:text-right"
          >
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase group-hover:text-signal">
              <span>Next // MSN-{next.index}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
            <h3 className="font-display text-3xl font-extrabold uppercase text-ink-primary group-hover:text-signal sm:text-4xl">
              {next.title}
            </h3>
            <p className="font-mono text-[10px] tracking-[0.12em] text-sage uppercase">
              {next.category}
            </p>
          </Link>
        </div>
      </nav>
    </article>
  );
}
