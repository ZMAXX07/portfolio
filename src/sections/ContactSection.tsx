import { ArrowUp, ArrowUpRight, FileText, Mail, Radio } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { CopyEmailButton } from '../components/ui/CopyEmailButton';
import { scrollToTarget } from '../lib/scroll';

/**
 * LOC-06 // COMMUNICATIONS DECK — Unified In-World Carrier Terminal.
 * Shares exact typography, borders, surface alternation, grid overlay,
 * amber/ice-blue accent hierarchy, and header structure with LOC-01–LOC-04.
 */
export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="cine-scene relative z-10 bg-[#0F1923]/64 text-ink-primary backdrop-blur-[1px] py-20 sm:py-28 lg:py-32"
    >
      <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Consistent Sector Header Bar (matches LOC-01 to LOC-04 exactly) */}
        <div className="mb-12 flex flex-col gap-4 border-b border-grid pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 font-mono text-[11px] tracking-[0.18em] uppercase">
              <span className="mr-2 bg-signal px-2 py-0.5 font-semibold text-void">LOC-06</span>
              <span className="text-sage">COMMUNICATIONS DECK</span>
            </p>
            <h2
              id="contact-heading"
              className="val-reveal font-display text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[0.88] uppercase"
            >
              Comms Terminal
            </h2>
          </div>

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="inline-flex min-h-[40px] items-center gap-2 self-start border border-grid bg-void px-4 py-2 font-mono text-[10px] tracking-[0.14em] text-ink-secondary uppercase transition-colors hover:border-signal hover:text-signal sm:self-auto cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Back to Command Bridge</span>
          </button>
        </div>

        {/* Two-Column Integrated Carrier Console */}
        <div className="grid grid-cols-1 gap-px border border-grid bg-grid lg:grid-cols-12">
          {/* Left: Active Uplink Station Console */}
          <div className="flex flex-col justify-between gap-8 bg-void p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-grid pb-3 font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className="inline-flex items-center gap-2 text-sage">
                  <Radio className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
                  <span>CARRIER RELAY // STANDBY</span>
                </span>
                <span className="text-ink-muted">{PROFILE.locationCompact}</span>
              </div>

              {/* Restrained Signal Array Schematic (echoes SchematicPlate language) */}
              <div className="relative overflow-hidden border border-grid bg-surface px-5 py-6">
                <svg
                  viewBox="0 0 420 112"
                  className="h-24 w-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <line x1="16" y1="56" x2="404" y2="56" stroke="#2B3B4B" strokeWidth="1" />
                  <circle cx="80" cy="56" r="24" stroke="#7EC8D9" strokeWidth="1.25" opacity="0.75" />
                  <circle cx="80" cy="56" r="38" stroke="#2B3B4B" strokeWidth="1" strokeDasharray="4 6" />
                  <circle cx="80" cy="56" r="5" fill="#FF4655" />
                  <path
                    d="M118 56 H158 L174 34 L196 78 L216 26 L236 74 L256 44 L274 56 H344"
                    stroke="#7EC8D9"
                    strokeWidth="1.75"
                  />
                  <rect x="344" y="38" width="52" height="36" fill="#0F1923" stroke="#FF4655" strokeWidth="1.25" />
                  <text x="370" y="60" textAnchor="middle" fill="#ECE8E1" fontSize="10" fontFamily="monospace">
                    LINK
                  </text>
                </svg>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                  <span>STATION // AITS-KADAPA</span>
                  <span className="text-sage">DIRECT CHANNEL</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-3xl font-bold uppercase text-ink-primary sm:text-4xl">
                  Ready for Transmission
                </h3>
                <p className="max-w-lg font-sans text-sm leading-[1.7] text-ink-secondary sm:text-base">
                  Open to software development roles, AI/ML engineering internships, generative AI builds, and interactive web collaborations.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-grid pt-6">
              <a
                href={`mailto:${PROFILE.email}`}
                className="clip-cut inline-flex min-h-[48px] items-center gap-2.5 bg-signal px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase transition-colors hover:bg-signal-hi"
              >
                <Mail className="h-4 w-4" strokeWidth={2} />
                <span>Transmit Email</span>
              </a>

              <CopyEmailButton />
            </div>
          </div>

          {/* Right: 4-Channel Communication Relay Matrix */}
          <div className="flex flex-col divide-y divide-grid bg-void lg:col-span-6">
            <a
              href={`mailto:${PROFILE.email}`}
              className="group flex flex-1 flex-col justify-between gap-2 p-6 transition-colors hover:bg-elevated sm:px-8"
            >
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className="text-signal">CH-01 // DIRECT MAIL</span>
                <span className="inline-flex items-center gap-1 text-sage">
                  SEND <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <p className="font-display text-2xl font-bold tracking-wide text-ink-primary break-all">
                {PROFILE.email}
              </p>
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-1 flex-col justify-between gap-2 p-6 transition-colors hover:bg-elevated sm:px-8"
            >
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className="text-signal">CH-02 // GITHUB</span>
                <span className="inline-flex items-center gap-1 text-sage">
                  VISIT <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <p className="font-display text-2xl font-bold uppercase tracking-wide text-ink-primary">
                {PROFILE.githubHandle}
              </p>
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-1 flex-col justify-between gap-2 p-6 transition-colors hover:bg-elevated sm:px-8"
            >
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className="text-signal">CH-03 // LINKEDIN</span>
                <span className="inline-flex items-center gap-1 text-sage">
                  CONNECT <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <p className="font-display text-xl font-bold tracking-wide text-ink-primary break-all sm:text-2xl">
                {PROFILE.linkedinHandle}
              </p>
            </a>

            <div className="flex flex-1 flex-col justify-between gap-2 bg-surface/60 p-6 sm:px-8">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className="text-ink-muted">CH-04 // RESUME PDF</span>
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  <FileText className="h-3.5 w-3.5" strokeWidth={1.75} /> PENDING
                </span>
              </div>
              <p className="font-mono text-xs text-ink-muted">
                PDF file not attached yet — request latest copy via email.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
