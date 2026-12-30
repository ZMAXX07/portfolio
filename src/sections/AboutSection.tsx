import { useState } from 'react';
import { PROFILE } from '../data/profile';

/**
 * SEC-01 // PLAYER PROFILE — Full-Bleed Sun-Lit Concrete Briefing Room.
 * Breaks completely out of dark-mode monotony with raw #E6E2DA architectural
 * concrete, full-height unedited portrait, and bold gunmetal condensed type.
 */
export function AboutSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative bg-concrete text-ink-dark overflow-hidden"
    >
      <div className="bg-concrete-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Monumental full-height unedited portrait panel */}
        <div className="relative lg:col-span-5 bg-stone border-b border-concrete-rule lg:border-b-0 lg:border-r">
          <div className="relative h-[460px] sm:h-[580px] lg:h-full lg:min-h-[780px] w-full overflow-hidden">
            {!imageError ? (
              <picture>
                <source
                  type="image/webp"
                  srcSet="/images/aslam-hussain-portrait-480.webp 480w, /images/aslam-hussain-portrait.webp 768w"
                  sizes="(max-width: 1023px) 100vw, 42vw"
                />
                <img
                  src="/images/aslam-hussain-portrait.jpg"
                  alt="Portrait of Shaik Mahammad Aslam Hussain wearing a navy three-piece suit outdoors"
                  width={768}
                  height={1024}
                  loading="lazy"
                  decoding="async"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-[50%_18%]"
                />
              </picture>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-void text-ink-primary">
                <span className="font-display text-7xl font-extrabold">{PROFILE.monogram}</span>
              </div>
            )}

            {/* Minimal corner identity tag stamped cleanly over dark coat edge */}
            <div className="absolute bottom-5 left-5 flex items-center gap-3 bg-void px-4 py-2 font-mono text-[10px] tracking-[0.14em] text-ink-primary uppercase">
              <span className="h-2 w-2 bg-signal" aria-hidden="true" />
              <span>{PROFILE.callsign}</span>
              <span className="text-grid">//</span>
              <span className="text-sage">{PROFILE.locationCompact}</span>
            </div>
          </div>
        </div>

        {/* Right: Concrete Briefing Dossier */}
        <div className="flex flex-col justify-between px-6 py-16 sm:px-12 sm:py-20 lg:col-span-7 lg:px-16 lg:py-24">
          <div className="space-y-10">
            {/* Sector eyebrow */}
            <div className="flex items-center justify-between border-b border-concrete-rule pb-4 font-mono text-[11px] tracking-[0.16em] uppercase">
              <span className="text-ink-dark font-semibold">
                <span className="mr-2 bg-signal px-2 py-0.5 text-void">01</span>
                PLAYER PROFILE
              </span>
              <span className="text-ink-slate">{PROFILE.term}</span>
            </div>

            {/* Huge condensed heading */}
            <div>
              <h2
                id="about-heading"
                className="reveal-up font-display text-[clamp(3rem,6.4vw,5.75rem)] font-extrabold leading-[0.88] tracking-[0.01em] text-ink-dark uppercase"
              >
                {PROFILE.shortName}
              </h2>
              <p className="reveal-up mt-4 font-mono text-xs tracking-[0.12em] text-sage-deep font-medium uppercase">
                {PROFILE.professionalIdentity}
              </p>
            </div>

            {/* Horizontal Service Specification Strip */}
            <dl className="reveal-up grid grid-cols-2 gap-6 border-y border-concrete-rule py-6 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-stone uppercase">Degree</dt>
                <dd className="mt-1 font-display text-lg font-bold text-ink-dark uppercase">
                  {PROFILE.degreeShort}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-stone uppercase">Term</dt>
                <dd className="mt-1 font-display text-lg font-bold text-ink-dark font-tabular">
                  {PROFILE.term}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-stone uppercase">CGPA</dt>
                <dd className="mt-1 font-display text-lg font-bold text-ink-dark font-tabular">
                  {PROFILE.cgpa}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-stone uppercase">Base</dt>
                <dd className="mt-1 font-display text-lg font-bold text-ink-dark uppercase">
                  Kadapa, IN
                </dd>
              </div>
            </dl>

            {/* Bio paragraphs */}
            <div className="space-y-4 max-w-2xl">
              {PROFILE.aboutParagraphs.map((para, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'reveal-up font-sans text-lg font-medium leading-[1.58] text-ink-dark'
                      : 'reveal-up font-sans text-base leading-[1.68] text-ink-slate'
                  }
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* 4-Row Specialty Index (clean brutalist horizontal ledger, NOT cards) */}
          <div className="mt-12 border-t-2 border-ink-dark pt-2">
            {PROFILE.focusDisciplines.map((item) => (
              <div
                key={item.index}
                className="reveal-up grid grid-cols-1 gap-2 border-b border-concrete-rule py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
              >
                <span className="font-mono text-xs font-semibold text-sage-deep font-tabular sm:col-span-1">
                  {item.index}
                </span>
                <h3 className="font-display text-xl font-bold uppercase text-ink-dark sm:col-span-4">
                  {item.title}
                </h3>
                <p className="font-sans text-sm leading-relaxed text-ink-slate sm:col-span-7">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
