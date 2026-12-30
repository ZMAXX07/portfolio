import { TIMELINE_ENTRIES } from '../data/timeline';
import { CREDENTIALS } from '../data/credentials';

/**
 * LOC-05B // SERVICE RECORD — Command Carrier Graphite Timeline & Credentials.
 */
export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="cine-scene relative z-10 border-t border-grid/55 bg-[#16222E]/60 text-ink-primary backdrop-blur-[1px] py-20 sm:py-28 lg:py-32"
    >
      <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-12 flex flex-col gap-4 border-b border-grid pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 font-mono text-[11px] tracking-[0.18em] uppercase">
              <span className="mr-2 bg-signal px-2 py-0.5 font-semibold text-void">LOC-05B</span>
              <span className="text-sage">SERVICE RECORD</span>
            </p>
            <h2
              id="experience-heading"
              className="val-reveal font-display text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[0.88] uppercase"
            >
              Career Log
            </h2>
          </div>

          <p className="font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
            Education · Internship · Verified Standing
          </p>
        </div>

        <div className="divide-y divide-grid border-y border-grid">
          {TIMELINE_ENTRIES.map((entry, idx) => (
            <article
              key={entry.id}
              className="reveal-up grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-start md:gap-8"
            >
              <div className="md:col-span-3 space-y-2">
                <p className="font-mono text-[10px] tracking-[0.16em] text-sage uppercase">
                  LOG-0{idx + 1} // {entry.type}
                </p>
                <p className="font-display text-4xl font-extrabold leading-none text-signal font-tabular">
                  {entry.period}
                </p>
              </div>

              <div className="md:col-span-9 space-y-4">
                <h3 className="font-display text-3xl font-bold leading-tight uppercase text-ink-primary sm:text-4xl">
                  {entry.title}
                </h3>
                <p className="font-sans text-base text-ink-secondary sm:text-lg">
                  {entry.organization}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {entry.meta.map((tag) => (
                    <span
                      key={tag}
                      className="border border-grid bg-surface px-3 py-1 font-mono text-[10px] tracking-[0.1em] text-ink-primary uppercase font-tabular"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Verified Credentials Deck */}
        <div className="mt-12 grid grid-cols-1 gap-px border border-grid bg-grid md:grid-cols-2">
          {CREDENTIALS.map((cred) => (
            <div key={cred.index} className="reveal-up flex flex-col justify-between gap-4 bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className="text-sage">{cred.category}</span>
                <span className="text-ink-muted font-tabular">{cred.period}</span>
              </div>
              <div>
                <h4 className="font-display text-2xl font-bold uppercase text-ink-primary">
                  {cred.title}
                </h4>
                <p className="mt-1 font-sans text-sm text-ink-secondary">{cred.issuer}</p>
              </div>
              <p className="font-mono text-xs text-signal font-tabular">{cred.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
