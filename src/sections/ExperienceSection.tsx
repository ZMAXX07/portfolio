import { TIMELINE_ENTRIES } from '../data/timeline';
import { CREDENTIALS } from '../data/credentials';

/**
 * SEC-04 // CAREER HISTORY — Warm Architectural Limestone Service Record.
 * Second bright contrast zone breaking dark monotony cleanly, styled like a
 * museum-grade aerospace service ledger.
 */
export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative bg-stone text-ink-dark py-20 sm:py-28 lg:py-32"
    >
      <div className="bg-concrete-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="mb-12 flex flex-col gap-5 border-b-2 border-ink-dark pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 font-mono text-[11px] tracking-[0.18em] uppercase font-semibold">
              <span className="mr-2 bg-signal px-2 py-0.5 text-void">04</span>
              <span className="text-sage-deep">CAREER LOG</span>
            </p>
            <h2
              id="experience-heading"
              className="reveal-up font-display text-[clamp(2.75rem,6vw,5.25rem)] font-extrabold leading-[0.88] tracking-[0.01em] uppercase"
            >
              Service Record
            </h2>
          </div>

          <p className="font-mono text-[11px] tracking-[0.12em] text-ink-slate uppercase">
            Education · Internship · Verified Standing
          </p>
        </div>

        {/* Full-Width Horizontal Timeline Ledger */}
        <div className="divide-y-2 divide-concrete-rule border-b-2 border-concrete-rule">
          {TIMELINE_ENTRIES.map((entry, idx) => (
            <article
              key={entry.id}
              className="reveal-up grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-start md:gap-8"
            >
              <div className="md:col-span-3 space-y-2">
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-sage-deep uppercase">
                  REC-0{idx + 1} // {entry.type}
                </p>
                <p className="font-display text-4xl font-extrabold leading-none text-ink-dark font-tabular">
                  {entry.period}
                </p>
              </div>

              <div className="md:col-span-9 space-y-4">
                <h3 className="font-display text-3xl font-bold leading-tight text-ink-dark uppercase sm:text-4xl">
                  {entry.title}
                </h3>
                <p className="font-sans text-base font-medium text-ink-slate sm:text-lg">
                  {entry.organization}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {entry.meta.map((tag) => (
                    <span
                      key={tag}
                      className="bg-void px-3 py-1 font-mono text-[10px] font-medium tracking-[0.1em] text-ink-primary uppercase font-tabular"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Verified Credentials Band (Dark Gunmetal Contrast Strip) */}
        <div className="mt-14 bg-void p-6 sm:p-10 text-ink-primary">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-grid pb-4">
            <h3 className="font-mono text-[11px] tracking-[0.16em] text-signal uppercase">
              Verified Credentials &amp; Standing
            </h3>
            <span className="font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase">
              Additional certificates pending verification
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {CREDENTIALS.map((cred) => (
              <div key={cred.index} className="space-y-2 border-l-2 border-signal pl-5">
                <p className="font-mono text-[10px] tracking-[0.14em] text-sage uppercase">
                  {cred.category} · {cred.period}
                </p>
                <h4 className="font-display text-2xl font-bold uppercase text-ink-primary">
                  {cred.title}
                </h4>
                <p className="font-sans text-sm text-ink-secondary">{cred.issuer}</p>
                <p className="font-mono text-xs text-signal font-tabular">{cred.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
