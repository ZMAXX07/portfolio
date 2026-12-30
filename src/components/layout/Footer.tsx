import { ArrowUp } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useLocalTime } from '../../hooks/useLocalTime';
import { scrollToTarget } from '../../lib/scroll';

interface FooterProps {
  onOpenTerminal: () => void;
}

export function Footer({ onOpenTerminal }: FooterProps) {
  const istTime = useLocalTime(PROFILE.timezone);

  return (
    <footer className="relative z-10 border-t border-grid bg-void/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tracking-[0.08em] text-ink-muted uppercase">
          <span className="inline-flex items-center gap-2 text-ink-primary">
            <span className="h-1.5 w-1.5 bg-signal" aria-hidden="true" />
            <span>{PROFILE.callsign}</span>
          </span>
          <span className="text-grid">//</span>
          <span>© 2026 {PROFILE.fullName}</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono text-[11px] tracking-[0.08em] text-ink-muted uppercase">
          <span className="font-tabular">
            IST <span className="text-sage">{istTime}</span>
          </span>

          <button
            type="button"
            onClick={onOpenTerminal}
            className="hidden sm:inline-flex items-center gap-1.5 hover:text-signal transition-colors cursor-pointer"
          >
            <kbd className="border border-grid bg-surface px-1.5 py-0.5 text-[10px] text-ink-secondary">/</kbd>
            <span>Terminal</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-signal transition-colors cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Bridge</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
