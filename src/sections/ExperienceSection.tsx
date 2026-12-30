import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { TIMELINE_ENTRIES } from '../data/timeline';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SectionHeader } from '../components/ui/SectionHeader';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ExperienceSection() {
  const railRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !railRef.current) return;

      gsap.fromTo(
        '.timeline-stem-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: railRef.current,
            start: 'top 75%',
            end: 'bottom 65%',
            scrub: 0.4,
          },
        }
      );
    },
    { scope: railRef, dependencies: [reduced] }
  );

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative border-t border-grid bg-void py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <SectionHeader
          index="05"
          label="Experience & Education"
          title="Background Log"
          headingId="experience-heading"
          aside="Verified Record"
        />

        <div ref={railRef} className="relative pl-8 sm:pl-12">
          {/* Base hairline stem */}
          <div className="absolute top-2 bottom-2 left-[5px] w-px bg-grid sm:left-[7px]" aria-hidden="true" />
          {/* Scroll-drawn Signal Orange progress stem */}
          <div
            className="timeline-stem-fill absolute top-2 bottom-2 left-[5px] w-px origin-top bg-signal sm:left-[7px]"
            style={{ transform: reduced ? 'scaleY(1)' : 'scaleY(0)' }}
            aria-hidden="true"
          />

          <div className="space-y-12 sm:space-y-16">
            {TIMELINE_ENTRIES.map((entry) => (
              <article
                key={entry.id}
                className="reveal-up relative grid grid-cols-1 gap-4 border-b border-grid pb-12 last:border-b-0 last:pb-0 md:grid-cols-12 md:gap-8"
              >
                {/* Node square */}
                <span
                  className={`absolute top-1.5 -left-8 h-[11px] w-[11px] border bg-void sm:-left-12 sm:h-[15px] sm:w-[15px] ${
                    entry.type === 'INTERNSHIP' ? 'border-signal' : 'border-sage'
                  }`}
                  aria-hidden="true"
                />

                <div className="md:col-span-3 space-y-1">
                  <p className="font-mono text-sm font-medium text-ink-primary font-tabular">
                    {entry.period}
                  </p>
                  <p
                    className={`font-mono text-[10px] tracking-[0.12em] uppercase ${
                      entry.type === 'INTERNSHIP' ? 'text-signal' : 'text-sage'
                    }`}
                  >
                    {entry.type}
                  </p>
                </div>

                <div className="md:col-span-9 space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-semibold leading-tight text-ink-primary sm:text-3xl">
                      {entry.title}
                    </h3>
                    <p className="font-sans text-base text-ink-secondary">
                      {entry.organization}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {entry.meta.map((tag) => (
                      <span
                        key={tag}
                        className="border border-grid bg-surface px-3 py-1 font-mono text-[10px] tracking-[0.08em] text-ink-secondary uppercase font-tabular"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
