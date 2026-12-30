import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { CopyEmailButton } from '../components/ui/CopyEmailButton';

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden border-t border-grid bg-void py-24 sm:py-32 lg:py-40"
    >
      {/* Subtle architectural corner ring echo (pure CSS/SVG — zero extra WebGL context) */}
      <svg
        viewBox="0 0 360 360"
        className="pointer-events-none absolute -right-28 -bottom-28 h-[360px] w-[360px] opacity-25 sm:h-[460px] sm:w-[460px]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="180" cy="180" r="160" stroke="#26292E" strokeWidth="1.25" />
        <circle cx="180" cy="180" r="120" stroke="#3A3D43" strokeWidth="1" strokeDasharray="4 10" />
        <path d="M 180 60 A 120 120 0 0 1 288 128" stroke="#FF5A1F" strokeWidth="2" />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <p className="mb-8 font-mono text-xs tracking-[0.12em] text-ink-muted uppercase font-tabular">
          <span className="text-signal">07</span>
          <span className="mx-2 text-grid">/</span>
          <span>Contact</span>
        </p>

        <h2
          id="contact-heading"
          className="reveal-up max-w-4xl font-display text-[clamp(2.5rem,7vw,6.25rem)] font-bold leading-[0.94] tracking-[-0.035em] text-ink-primary uppercase"
        >
          Let&apos;s build something <span className="text-signal">real.</span>
        </h2>

        <div className="mt-12 flex flex-col gap-6 border-t border-grid pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <a
              href={`mailto:${PROFILE.email}`}
              className="link-editorial font-display text-[clamp(1.125rem,2.4vw,1.875rem)] font-medium tracking-[-0.015em] text-ink-primary hover:text-signal transition-colors break-all"
            >
              {PROFILE.email}
            </a>
            <CopyEmailButton />
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs tracking-[0.1em] uppercase">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial text-ink-secondary hover:text-ink-primary"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
              <span className="sr-only"> (opens in new tab)</span>
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial text-ink-secondary hover:text-ink-primary"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
