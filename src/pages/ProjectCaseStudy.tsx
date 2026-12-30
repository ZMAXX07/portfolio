import { useEffect } from 'react';
import { Link, useRoute } from 'wouter';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { getNextProject, getPrevProject, getProjectBySlug, PROJECTS } from '../data/projects';
import { SchematicPlate } from '../components/ui/SchematicPlate';
import { ArchitectureFlow } from '../components/ui/ArchitectureFlow';
import { NotFoundPage } from './NotFoundPage';

export function ProjectCaseStudy() {
  const [, params] = useRoute('/work/:slug');
  const slug = params?.slug ?? '';
  const project = getProjectBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (project) {
      document.title = `${project.title} — Case Study | Aslam Hussain`;
    }
  }, [project]);

  if (!project) {
    return <NotFoundPage />;
  }

  const next = getNextProject(project.slug);
  const prev = getPrevProject(project.slug);
  const totalCount = String(PROJECTS.length).padStart(2, '0');

  return (
    <article className="min-h-[100svh] bg-void pt-24 pb-16 sm:pt-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        {/* Top bar: Back link + Case study index */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-grid pb-4 font-mono text-[11px] tracking-[0.12em] uppercase">
          <Link href="/" className="link-editorial text-ink-secondary hover:text-signal">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Back to Portfolio</span>
          </Link>

          <span className="font-tabular text-ink-muted">
            CASE STUDY <span className="text-signal">{project.index}</span> / {totalCount}
          </span>
        </div>

        {/* 1. Header / Project Introduction */}
        <header className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 space-y-4">
            <p className="font-mono text-xs tracking-[0.12em] text-sage uppercase">
              {project.category} · {project.subtitle}
            </p>
            <h1 className="font-display text-[clamp(2.35rem,6.5vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.035em] text-ink-primary">
              {project.title}
            </h1>
            <p className="max-w-3xl font-sans text-lg leading-[1.68] text-ink-secondary pt-2">
              {project.overview}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-4 lg:justify-end">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 bg-signal px-6 py-3 font-mono text-xs font-semibold tracking-[0.12em] text-void uppercase transition-colors hover:bg-signal-hi"
              >
                <span>Open Live Site</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 border border-grid px-6 py-3 font-mono text-xs tracking-[0.12em] text-ink-primary uppercase hover:border-signal hover:text-signal transition-colors"
              >
                <span>Source Code</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
            )}
            {!project.liveUrl && !project.githubUrl && (
              <span className="border border-grid bg-surface px-4 py-2.5 font-mono text-[11px] tracking-[0.1em] text-ink-muted uppercase">
                External Links Unavailable
              </span>
            )}
          </div>
        </header>

        {/* Honest disclosure banner when repo details are pending */}
        {project.detailsPending && project.missingDetailsNote && (
          <div className="mb-12 border border-grid border-l-2 border-l-signal bg-surface px-5 py-4 font-mono text-xs leading-relaxed text-ink-secondary">
            <span className="text-signal uppercase tracking-[0.1em] mr-2">Data Notice:</span>
            {project.missingDetailsNote}
          </div>
        )}

        {/* Bespoke Schematic Visual */}
        <div className="mb-14 lg:mb-20">
          <SchematicPlate
            variant={project.plateVariant}
            index={project.index}
            title={project.title}
            aspect="wide"
            conceptual={project.detailsPending}
          />
          <p className="mt-3 font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase">
            {project.architectureCaption}
          </p>
        </div>

        {/* Highlights strip (only verified metrics/status) */}
        {project.highlights && (
          <div className="mb-16 grid grid-cols-2 gap-px border border-grid bg-grid sm:grid-cols-3 md:grid-cols-4">
            {project.highlights.map((h) => (
              <div key={h.label} className="bg-surface p-6">
                <p className="font-display text-2xl font-bold text-ink-primary font-tabular sm:text-3xl">
                  {h.value}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase">
                  {h.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* 2 & 3. Problem & Solution / Approach */}
        <section className="mb-16 grid grid-cols-1 gap-10 border-t border-grid pt-12 md:grid-cols-2 lg:gap-16">
          <div className="space-y-4">
            <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
              01 / Problem Addressed
            </h2>
            <p className="font-sans text-base leading-[1.72] text-ink-secondary sm:text-lg">
              {project.problem}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
              02 / Solution &amp; Approach
            </h2>
            <p className="font-sans text-base leading-[1.72] text-ink-primary sm:text-lg">
              {project.approach}
            </p>
          </div>
        </section>

        {/* 4. Architecture / Workflow Diagram */}
        <section className="mb-16 border-t border-grid pt-12 space-y-6">
          <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
            03 / {project.detailsPending ? 'Conceptual Workflow' : 'System Architecture'}
          </h2>
          <ArchitectureFlow nodes={project.architectureFlow} />
        </section>

        {/* 5. Main Features */}
        <section className="mb-16 border-t border-grid pt-12">
          <h2 className="mb-6 font-mono text-xs tracking-[0.12em] text-signal uppercase">
            04 / {project.detailsPending ? 'Workflow Scope (Spec Pending)' : 'Key Features'}
          </h2>
          <ol className="divide-y divide-grid border-y border-grid">
            {project.features.map((feat, i) => (
              <li key={feat} className="flex items-baseline gap-6 py-5">
                <span className="font-mono text-xs text-ink-muted font-tabular">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-sans text-base text-ink-primary sm:text-lg">
                  {feat}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* 6. Technology Stack & Why It Was Used */}
        <section className="mb-16 border-t border-grid pt-12 space-y-6">
          <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
            05 / Technology Stack &amp; Rationale
          </h2>

          {project.techStack.length > 0 ? (
            <div className="space-y-8">
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-grid bg-surface px-3 py-1.5 font-mono text-xs text-ink-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {project.techRationale.length > 0 && (
                <div className="grid grid-cols-1 gap-px border border-grid bg-grid md:grid-cols-2">
                  {project.techRationale.map((item) => (
                    <div key={item.name} className="bg-void p-5 space-y-1.5">
                      <p className="font-mono text-xs text-sage uppercase tracking-[0.08em]">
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
            <div className="border border-grid bg-surface p-6 font-mono text-xs leading-relaxed text-ink-muted">
              Verified technology stack details are currently unavailable for {project.title} and will be populated once confirmed directly from the repository.
            </div>
          )}
        </section>

        {/* 7 & 8. Contribution + Challenges */}
        <section className="mb-16 grid grid-cols-1 gap-12 border-t border-grid pt-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
              06 / Contribution &amp; Implementation
            </h2>
            <ul className="space-y-4">
              {project.contribution.map((item) => (
                <li key={item} className="flex items-start gap-3 font-sans text-base leading-relaxed text-ink-secondary">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-signal" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
              07 / Technical Challenges &amp; Solutions
            </h2>
            {project.challenges.length > 0 ? (
              <div className="space-y-4">
                {project.challenges.map((item, idx) => (
                  <div key={idx} className="border border-grid bg-surface p-5 space-y-2.5">
                    <p className="font-sans text-sm font-medium text-ink-primary">
                      {item.challenge}
                    </p>
                    <p className="font-sans text-sm leading-relaxed text-sage">
                      → {item.solution}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-grid bg-surface p-6 font-mono text-xs leading-relaxed text-ink-muted">
                Specific implementation challenges and engineering trade-offs will be documented here once repository details are supplied.
              </div>
            )}
          </div>
        </section>

        {/* 9 & 10. Verified Outcomes + External Links */}
        <section className="mb-20 grid grid-cols-1 gap-10 border-t border-grid pt-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8 space-y-5">
            <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
              08 / Outcomes &amp; Verified Details
            </h2>
            <ul className="space-y-3">
              {project.outcomes.map((item) => (
                <li key={item} className="flex items-start gap-3 font-sans text-base leading-relaxed text-ink-secondary">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-sage" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <h2 className="font-mono text-xs tracking-[0.12em] text-signal uppercase">
              09 / Project Links
            </h2>
            <div className="border border-grid bg-surface p-5 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between gap-4 border-b border-grid pb-3">
                <span className="text-ink-muted uppercase">Live Demo</span>
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sage hover:text-signal"
                  >
                    <span>Visit</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-ink-muted">Unavailable</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-ink-muted uppercase">GitHub Repo</span>
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sage hover:text-signal"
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
        </section>

        {/* 11. Previous / Next Project Navigation (cycles across all 7 projects) */}
        <nav aria-label="Case study navigation" className="border-t border-grid pt-12">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              href={`/work/${prev.slug}`}
              className="group flex flex-col justify-between gap-4 border border-grid bg-surface p-6 transition-colors hover:border-sage sm:p-8"
            >
              <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase group-hover:text-sage transition-colors">
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" strokeWidth={1.75} />
                <span>Previous · {prev.index}</span>
              </span>
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink-primary group-hover:text-sage transition-colors sm:text-3xl">
                  {prev.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-ink-muted uppercase">{prev.subtitle}</p>
              </div>
            </Link>

            <Link
              href={`/work/${next.slug}`}
              className="group flex flex-col justify-between gap-4 border border-grid bg-surface p-6 text-left transition-colors hover:border-signal sm:p-8 md:text-right"
            >
              <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase group-hover:text-signal transition-colors md:justify-end">
                <span>Next · {next.index}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink-primary group-hover:text-signal transition-colors sm:text-3xl">
                  {next.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-sage uppercase">{next.subtitle}</p>
              </div>
            </Link>
          </div>
        </nav>
      </div>
    </article>
  );
}
