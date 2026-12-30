import { useState } from 'react';
import { PROFILE } from '../data/profile';

/**
 * LOC-05 // PLAYER QUARTERS — Command Carrier Crew Profile & Background.
 */
export function AboutSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="cine-scene relative z-10 bg-[#0F1923]/62 text-ink-primary backdrop-blur-[1px] py-20 sm:py-28 lg:py-32"
    >
      <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Sector Header */}
        <div className="mb-12 flex flex-col gap-4 border-b border-grid pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 font-mono text-[11px] tracking-[0.18em] uppercase">
              <span className="mr-2 bg-signal px-2 py-0.5 font-semibold text-void">02</span>
              <span className="text-sage">DEVELOPER QUARTERS</span>
            </p>
            <h2
              id="about-heading"
              className="val-reveal font-display text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[0.88] uppercase"
            >
              Developer Profile
            </h2>
          </div>

          <p className="font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
            {PROFILE.callsign} // {PROFILE.locationCompact}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Authentic Unedited Portrait in Carrier Dossier Frame */}
          <div className="lg:col-span-4">
            <div className="mx-auto max-w-[380px] lg:sticky lg:top-24 lg:mx-0 lg:max-w-none">
              <figure className="border border-grid bg-void">
                <div className="flex items-center justify-between border-b border-grid bg-elevated px-4 py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                  <span className="inline-flex items-center gap-2 text-ink-primary">
                    <span className="h-1.5 w-1.5 bg-signal" />
                    <span>{PROFILE.callsign}</span>
                  </span>
                  <span className="text-sage">ACTIVE</span>
                </div>

                <div className="relative aspect-square w-full overflow-hidden bg-void">
                  {!imageError ? (
                    <picture>
                      <source
                        type="image/webp"
                        srcSet="/images/aslam-hussain-portrait-480.webp 480w, /images/aslam-hussain-portrait.webp 720w"
                        sizes="(max-width: 767px) 90vw, (max-width: 1023px) 380px, 30vw"
                      />
                      <img
                        src="/images/aslam-hussain-portrait.jpg"
                        alt="Half-length portrait of Shaik Mahammad Aslam Hussain in a navy three-piece suit"
                        width={720}
                        height={720}
                        loading="lazy"
                        decoding="async"
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    </picture>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-void">
                      <span className="font-display text-6xl font-extrabold text-ink-primary">
                        {PROFILE.monogram}
                      </span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0F1923]/75 to-transparent"
                  />
                </div>

                <dl className="divide-y divide-grid border-t border-grid font-mono text-[11px]">
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase">Name</dt>
                    <dd className="text-right text-ink-primary">{PROFILE.shortName}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase">Program</dt>
                    <dd className="text-right text-sage">{PROFILE.degreeShort}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase">Term</dt>
                    <dd className="text-right text-ink-secondary font-tabular">{PROFILE.term}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted uppercase">CGPA</dt>
                    <dd className="text-right text-signal font-semibold font-tabular">{PROFILE.cgpa}</dd>
                  </div>
                </dl>
              </figure>
            </div>
          </div>

          {/* Right: Briefing & Specialties */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            <div className="grid grid-cols-1 gap-px border border-grid bg-grid sm:grid-cols-3">
              <div className="bg-void p-5">
                <p className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">Institution</p>
                <p className="mt-1.5 font-sans text-sm font-medium text-ink-primary">
                  AITS Autonomous, Kadapa
                </p>
              </div>
              <div className="bg-void p-5">
                <p className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">Specialization</p>
                <p className="mt-1.5 font-display text-xl font-bold uppercase text-sage">
                  CSE (AI &amp; ML)
                </p>
              </div>
              <div className="bg-void p-5">
                <p className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">CGPA</p>
                <p className="mt-1.5 font-display text-xl font-bold text-signal font-tabular">
                  {PROFILE.cgpa}
                </p>
              </div>
            </div>

            <div className="space-y-5 border border-grid bg-void/85 p-6 sm:p-8">
              <p className="font-mono text-[10px] tracking-[0.16em] text-sage uppercase">
                PERSONNEL BRIEFING // {PROFILE.fullName}
              </p>
              {PROFILE.aboutParagraphs.map((para, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'reveal-up font-sans text-lg leading-[1.6] text-ink-primary'
                      : 'reveal-up font-sans text-base leading-[1.7] text-ink-secondary'
                  }
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-px border border-grid bg-grid sm:grid-cols-2">
              {PROFILE.focusDisciplines.map((item) => (
                <div key={item.index} className="reveal-up flex flex-col gap-2.5 bg-void p-6">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-signal font-tabular">
                    SPEC-{item.index}
                  </span>
                  <h3 className="font-display text-xl font-bold uppercase text-ink-primary">
                    {item.title}
                  </h3>
                  <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                    {item.detail}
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
