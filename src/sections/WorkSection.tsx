import { Link } from 'wouter';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SchematicPlate } from '../components/ui/SchematicPlate';

export function WorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative border-t border-grid bg-void py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <SectionHeader
          index="03"
          label="Selected Projects"
          title="Engineering Work"
          headingId="work-heading"
          aside="07 Full Case Studies"
        />

        {/* All seven projects presented with equal editorial hierarchy */}
        <div className="space-y-24 lg:space-y-32">
          {PROJECTS.map((project) => {
            const mediaFirst = project.layout === 'media-left';
            return (
              <article
                key={project.id}
                className="reveal-up grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                {/* Media / Bespoke Schematic Plate */}
                <div
                  className={`lg:col-span-7 ${
                    mediaFirst ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <Link
                    href={`/work/${project.slug}`}
                    className="block focus-visible:outline-signal"
                    aria-label={`Open ${project.title} case study`}
                  >
                    <SchematicPlate
                      variant={project.plateVariant}
                      index={project.index}
                      title={project.title}
                      aspect={project.imageAspect}
                      conceptual={project.detailsPending}
                    />
                  </Link>
                </div>

                {/* Editorial Details */}
                <div
                  className={`flex flex-col gap-6 lg:col-span-5 ${
                    mediaFirst ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-[0.12em] uppercase">
                    <span className="font-tabular text-ink-muted">
                      <span className="text-signal">{project.index}</span> / {project.category}
                    </span>
                    {project.liveUrl ? (
                      <span className="inline-flex items-center gap-1.5 text-sage">
                        <span className="h-1.5 w-1.5 bg-sage" aria-hidden="true" />
                        LIVE
                      </span>
                    ) : project.detailsPending ? (
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <span className="h-1.5 w-1.5 border border-ink-muted" aria-hidden="true" />
                        SPEC PENDING
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold leading-[1.04] tracking-[-0.025em] text-ink-primary">
                      <Link
                        href={`/work/${project.slug}`}
                        className="hover:text-signal transition-colors"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="font-mono text-xs tracking-[0.06em] text-sage uppercase">
                      {project.subtitle}
                    </p>
                  </div>

                  <p className="font-sans text-base leading-[1.65] text-ink-secondary">
                    {project.summary}
                  </p>

                  {/* Verified highlights (only when available) */}
                  {project.highlights && (
                    <div className="grid grid-cols-2 gap-px border border-grid bg-grid sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                      {project.highlights.slice(0, 3).map((item) => (
                        <div key={item.label} className="bg-surface px-3 py-2.5">
                          <p className="font-display text-sm font-semibold text-ink-primary font-tabular">
                            {item.value}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] tracking-[0.06em] text-ink-muted uppercase">
                            {item.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Verified stack tags OR honest pending label */}
                  {project.techStack.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 6).map((tech) => (
                        <span
                          key={tech}
                          className="border border-grid bg-surface px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-ink-secondary uppercase"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.techStack.length > 6 && (
                        <span className="border border-grid px-2 py-1 font-mono text-[10px] text-ink-muted">
                          +{project.techStack.length - 6}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="border border-grid bg-surface px-3.5 py-2.5 font-mono text-[11px] tracking-[0.06em] text-ink-muted">
                      Tech stack &amp; repository links pending verification.
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <Link
                      href={`/work/${project.slug}`}
                      className="link-editorial font-mono text-xs font-semibold tracking-[0.1em] text-signal hover:text-signal-hi uppercase"
                    >
                      <span>View Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </Link>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-editorial font-mono text-xs tracking-[0.1em] text-ink-primary hover:text-sage uppercase"
                      >
                        <span>Live Site</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
