import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ArrowUpRight, Terminal } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../../data/profile';
import { EASE_EDITORIAL } from '../../lib/sceneState';
import { scrollToTarget } from '../../lib/scroll';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenTerminal: () => void;
}

export function MobileDrawer({ open, onClose, onOpenTerminal }: MobileDrawerProps) {
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const navigate = (id: string) => {
    onClose();
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => scrollToTarget(`#${id}`), 160);
      return;
    }
    window.setTimeout(() => scrollToTarget(`#${id}`), 80);
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-40 flex flex-col justify-between bg-void px-6 pt-24 pb-8 md:hidden"
        >
          <div className="bg-draft-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

          <nav aria-label="Mobile sections" className="relative z-10 flex flex-col border-t border-grid">
            {NAV_ITEMS.map((item, i) => (
              <m.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ delay: 0.04 * i, duration: 0.32, ease: EASE_EDITORIAL }}
                onClick={() => navigate(item.id)}
                className="flex min-h-[60px] items-baseline justify-between border-b border-grid py-4 text-left cursor-pointer group"
              >
                <span className="font-display text-3xl font-semibold tracking-tight text-ink-primary group-active:text-signal">
                  {item.label}
                </span>
                <span className="font-mono text-xs text-ink-muted font-tabular">
                  {item.index}
                </span>
              </m.button>
            ))}
          </nav>

          <div className="relative z-10 flex flex-col gap-5 border-t border-grid pt-6">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTerminal();
              }}
              className="flex min-h-[44px] w-full items-center justify-between border border-grid px-4 font-mono text-xs tracking-[0.1em] text-sage hover:border-signal hover:text-signal cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
                OPEN TERMINAL
              </span>
              <span>&gt;_</span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-ink-muted">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink-secondary hover:text-signal"
              >
                GITHUB <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink-secondary hover:text-signal"
              >
                LINKEDIN <ArrowUpRight className="h-3 w-3" />
              </a>
              <span>{PROFILE.locationCompact}</span>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
