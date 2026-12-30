import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface StatementWord {
  text: string;
  accent?: boolean;
}

const STATEMENT_WORDS: StatementWord[] = [
  { text: 'I' },
  { text: 'engineer' },
  { text: 'full-stack' },
  { text: 'systems' },
  { text: 'where' },
  { text: 'reliable', accent: true },
  { text: 'software,' },
  { text: 'applied', accent: true },
  { text: 'intelligence,' },
  { text: 'and' },
  { text: 'intentional' },
  { text: 'interfaces' },
  { text: 'operate' },
  { text: 'as' },
  { text: 'one' },
  { text: 'machine.' },
];

export function StatementSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced) return;

      const words = gsap.utils.toArray<HTMLElement>('.statement-word');
      gsap.fromTo(
        words,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            end: 'bottom 68%',
            scrub: 0.5,
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [reduced] }
  );

  return (
    <section
      id="statement"
      ref={sectionRef}
      aria-labelledby="statement-label"
      className="relative border-t border-grid bg-void py-24 sm:py-32 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <p
          id="statement-label"
          className="mb-10 font-mono text-xs tracking-[0.12em] text-ink-muted uppercase font-tabular"
        >
          <span className="text-signal">01</span>
          <span className="mx-2 text-grid">/</span>
          <span>Identity Statement</span>
        </p>

        <p className="max-w-5xl font-display text-[clamp(2rem,5.4vw,4.75rem)] font-semibold leading-[1.06] tracking-[-0.03em]">
          {STATEMENT_WORDS.map((word, idx) => (
            <span
              key={`${word.text}-${idx}`}
              className={`statement-word inline-block mr-[0.26em] ${
                word.accent ? 'text-signal' : 'text-ink-primary'
              }`}
            >
              {word.text}
            </span>
          ))}
        </p>

        <div className="mt-12 flex flex-col gap-3 border-t border-grid pt-6 sm:flex-row sm:items-center sm:justify-between font-mono text-[11px] tracking-[0.1em] text-ink-muted uppercase">
          <span>Production-minded code. Human-in-the-loop intelligence.</span>
          <span className="text-sage">Zero filler.</span>
        </div>
      </div>
    </section>
  );
}
