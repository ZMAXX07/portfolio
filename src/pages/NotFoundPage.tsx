import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section className="flex min-h-[calc(100svh-80px)] flex-col items-center justify-center bg-void px-5 pt-20 text-center">
      <p className="font-mono text-xs tracking-[0.18em] text-signal uppercase">
        ERROR 404 // SECTOR UNMAPPED
      </p>
      <h1 className="mt-4 font-display text-[clamp(3rem,10vw,7rem)] font-bold leading-none tracking-[-0.04em] text-ink-primary uppercase">
        Signal Lost.
      </h1>
      <p className="mt-4 max-w-md font-sans text-base text-ink-secondary">
        This coordinate does not map to an active sector in PLAYER 01 headquarters.
      </p>
      <Link
        href="/"
        className="clip-chamfer mt-8 inline-flex min-h-[48px] items-center gap-2 bg-signal px-6 py-3 font-mono text-xs font-semibold tracking-[0.12em] text-void uppercase transition-colors hover:bg-signal-hi"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        <span>Return to Atrium</span>
      </Link>
    </section>
  );
}
