import { ArrowUpRight, FileText, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { CopyEmailButton } from '../components/ui/CopyEmailButton';

/**
 * SEC-05 // CONTACT TERMINAL — Deep Smoked Slate Communication Bunker.
 */
export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden bg-void text-ink-primary py-24 sm:py-32 lg:py-36"
    >
      <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        {/* Sector Tag */}
        <p className="mb-4 font-mono text-[11px] tracking-[0.18em] uppercase">
          <span className="mr-2 bg-signal px-2 py-0.5 font-semibold text-void">LOC-05</span>
          <span className="text-sage">COMMUNICATION DECK</span>
        </p>

        {/* Edge-to-Edge Condensed Heading */}
        <h2
          id="contact-heading"
          className="reveal-up font-display text-[clamp(3.25rem,10.5vw,9.25rem)] font-extrabold leading-[0.84] tracking-[0.01em] uppercase"
        >
          Establish <span className="text-signal">Link.</span>
        </h2>

        {/* Direct Transmission Bar */}
        <div className="mt-10 flex flex-wrap items-center gap-4 border-y border-grid py-7">
          <a
            href={`mailto:${PROFILE.email}`}
            className="clip-cut inline-flex min-h-[52px] items-center gap-2.5 bg-signal px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase transition-colors hover:bg-signal-hi"
          >
            <Mail className="h-4 w-4" strokeWidth={2} />
            <span>Transmit Email</span>
          </a>

          <CopyEmailButton />

          <span className="ml-auto hidden lg:inline font-mono text-[11px] tracking-[0.12em] text-sage uppercase">
            STATUS // DIRECT RELAY OPEN
          </span>
        </div>

        {/* Full-Width Stacked Communication Relay Strip */}
        <div className="divide-y divide-grid border-b border-grid">
          <a
            href={`mailto:${PROFILE.email}`}
            className="group grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-center hover:bg-surface/60 px-2 transition-colors"
          >
            <span className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase sm:col-span-3">
              CH-01 // DIRECT MAIL
            </span>
            <span className="font-display text-2xl font-bold tracking-wide text-ink-primary break-all sm:col-span-7 sm:text-3xl">
              {PROFILE.email}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-sage uppercase sm:col-span-2 sm:justify-end">
              OPEN <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>

          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-center hover:bg-surface/60 px-2 transition-colors"
          >
            <span className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase sm:col-span-3">
              CH-02 // GITHUB
            </span>
            <span className="font-display text-2xl font-bold uppercase tracking-wide text-ink-primary sm:col-span-7 sm:text-3xl">
              {PROFILE.githubHandle}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-sage uppercase sm:col-span-2 sm:justify-end">
              VISIT <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>

          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-center hover:bg-surface/60 px-2 transition-colors"
          >
            <span className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase sm:col-span-3">
              CH-03 // LINKEDIN
            </span>
            <span className="font-display text-2xl font-bold tracking-wide text-ink-primary break-all sm:col-span-7 sm:text-3xl">
              {PROFILE.linkedinHandle}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-sage uppercase sm:col-span-2 sm:justify-end">
              CONNECT <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>

          <div className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-center px-2 opacity-80">
            <span className="font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase sm:col-span-3">
              CH-04 // RESUME PDF
            </span>
            <span className="font-mono text-sm text-ink-muted sm:col-span-7">
              PDF file not attached yet — request latest copy via email.
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-muted uppercase sm:col-span-2 sm:justify-end">
              <FileText className="h-4 w-4" strokeWidth={1.75} /> PENDING
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
