import { useState } from 'react';
import { PROFILE } from '../data/profile';
import { SectionHeader } from '../components/ui/SectionHeader';

export function AboutSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative border-t border-grid bg-void py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <SectionHeader
          index="02"
          label="About"
          title="Engineering Profile"
          headingId="about-heading"
          aside="Kadapa, Andhra Pradesh, IN"
        />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left sticky editorial portrait & profile ledger */}
          <div className="lg:col-span-4">
            <div className="mx-auto max-w-[380px] lg:sticky lg:top-24 lg:mx-0 lg:max-w-none">
              <figure className="group/portrait relative border border-grid bg-surface">
                {/* Top registration bar (matches SchematicPlate visual grammar) */}
                <div className="flex items-center justify-between border-b border-grid bg-void px-4 py-2.5 font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                  <span className="font-tabular">
                    PORTRAIT <span className="text-signal">01</span>
                  </span>
                  <span className="flex items-center gap-2 text-sage">
                    <span>{PROFILE.shortName}</span>
                    <span className="inline-block h-1.5 w-1.5 bg-signal" aria-hidden="true" />
                  </span>
                </div>

                {/* Natural unedited photograph with explicit 3:4 aspect ratio (0 CLS) */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-elevated">
                  {!imageError ? (
                    <picture>
                      <source
                        type="image/webp"
                        srcSet="/images/aslam-hussain-portrait-480.webp 480w, /images/aslam-hussain-portrait.webp 768w"
                        sizes="(max-width: 767px) 90vw, (max-width: 1023px) 380px, 30vw"
                      />
                      <img
                        src="/images/aslam-hussain-portrait.jpg"
                        alt="Portrait of Shaik Mahammad Aslam Hussain wearing a navy three-piece suit outdoors"
                        width={768}
                        height={1024}
                        loading="lazy"
                        decoding="async"
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover object-[50%_18%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/portrait:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover/portrait:scale-100"
                      />
                    </picture>
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center bg-void">
                      <div className="bg-draft-grid absolute inset-0 opacity-60" aria-hidden="true" />
                      <span
                        className="relative font-display text-6xl font-bold tracking-[-0.04em] text-ink-primary/90 select-none"
                        aria-hidden="true"
                      >
                        {PROFILE.monogram}
                      </span>
                    </div>
                  )}

                  {/* Minimal corner registration ticks on hover */}
                  <span className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-transparent transition-colors duration-300 group-hover/portrait:border-signal" aria-hidden="true" />
                  <span className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-transparent transition-colors duration-300 group-hover/portrait:border-signal" aria-hidden="true" />
                  <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-transparent transition-colors duration-300 group-hover/portrait:border-signal" aria-hidden="true" />
                  <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-transparent transition-colors duration-300 group-hover/portrait:border-signal" aria-hidden="true" />
                </div>

                {/* Subtle editorial caption */}
                <figcaption className="flex items-center justify-between border-t border-grid bg-void/90 px-4 py-2 font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase">
                  <span>ID / 2023–2027</span>
                  <span>{PROFILE.locationCompact}</span>
                </figcaption>

                {/* Verified profile metadata ledger */}
                <dl className="divide-y divide-grid border-t border-grid font-mono text-[11px]">
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase tracking-[0.08em]">Name</dt>
                    <dd className="text-right text-ink-primary">{PROFILE.fullName}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase tracking-[0.08em]">Location</dt>
                    <dd className="text-right text-ink-secondary">{PROFILE.location}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase tracking-[0.08em]">Focus</dt>
                    <dd className="text-right text-sage">Software · AI/ML · GenAI</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase tracking-[0.08em]">Degree</dt>
                    <dd className="text-right text-ink-secondary">{PROFILE.degreeShort}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase tracking-[0.08em]">CGPA</dt>
                    <dd className="text-right text-ink-primary font-tabular">{PROFILE.cgpa}</dd>
                  </div>
                </dl>
              </figure>
            </div>
          </div>

          {/* Right editorial narrative + 3 pillars */}
          <div className="flex flex-col justify-between gap-12 lg:col-span-8">
            <div className="space-y-6 max-w-2xl">
              <p className="reveal-up font-mono text-xs tracking-[0.12em] text-sage uppercase">
                {PROFILE.shortName}
                <span className="mx-2 text-grid">—</span>
                <span>{PROFILE.professionalIdentity}</span>
              </p>

              {PROFILE.aboutParagraphs.map((para, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'reveal-up font-sans text-lg leading-[1.6] text-ink-primary sm:text-xl'
                      : 'reveal-up font-sans text-base leading-[1.7] text-ink-secondary'
                  }
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-px border border-grid bg-grid sm:grid-cols-3">
              {PROFILE.pillars.map((pillar) => (
                <div key={pillar.index} className="reveal-up flex flex-col gap-3 bg-void p-6">
                  <span className="font-mono text-[11px] tracking-[0.12em] text-signal font-tabular">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink-primary">
                    {pillar.title}
                  </h3>
                  <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
