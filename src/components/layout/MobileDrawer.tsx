import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ArrowUpRight, Compass, Terminal, X } from 'lucide-react';
import { CARRIER_LOCATIONS } from '../../data/carrier';
import { PROFILE } from '../../data/profile';
import { PROJECTS } from '../../data/projects';
import { EASE_EDITORIAL } from '../../lib/sceneState';
import { scrollToTarget } from '../../lib/scroll';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenTerminal: () => void;
  onStartExplore?: () => void;
}

/**
 * Full-screen Command Carrier Direct Access Map ([M] or Direct Access button).
 */
export function MobileDrawer({ open, onClose, onOpenTerminal, onStartExplore }: MobileDrawerProps) {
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

  const navigateSection = (selector: string) => {
    onClose();
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => scrollToTarget(selector), 150);
      return;
    }
    window.setTimeout(() => scrollToTarget(selector), 60);
  };

  const navigateMission = (slug: string) => {
    onClose();
    setLocation(`/work/${slug}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          id="carrier-map-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Command Carrier Direct Access Map"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-[70] overflow-y-auto bg-void/97 backdrop-blur-md"
        >
          <div className="bg-carrier-grid pointer-events-none fixed inset-0 opacity-75" aria-hidden="true" />

          <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
            <div className="flex items-center justify-between border-b border-grid pb-5">
              <div className="flex items-center gap-3 font-mono text-xs tracking-[0.16em] uppercase">
                <span className="h-2.5 w-2.5 bg-signal" />
                <span className="text-ink-primary">COMMAND CARRIER</span>
                <span className="text-grid">//</span>
                <span className="text-sage">DIRECT ACCESS</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center gap-2 border border-grid bg-surface px-4 font-mono text-[11px] tracking-[0.14em] text-ink-primary uppercase hover:border-signal hover:text-signal cursor-pointer"
              >
                <span>Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-5">
                <p className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
                  CARRIER LOCATIONS (06)
                </p>
                <div className="divide-y divide-grid border-y border-grid">
                  {CARRIER_LOCATIONS.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => navigateSection(loc.targetSection)}
                      className="group flex w-full items-center justify-between gap-4 px-2 py-4 text-left hover:bg-surface/70 transition-colors cursor-pointer"
                    >
                      <div>
                        <span className="font-display text-3xl font-bold uppercase text-ink-primary group-hover:text-signal">
                          {loc.label}
                        </span>
                        <p className="font-mono text-[10px] tracking-[0.1em] text-sage uppercase">
                          {loc.subtitle}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-ink-muted font-tabular">
                        {loc.code}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (location !== '/') setLocation('/');
                    window.setTimeout(() => {
                      scrollToTarget(0, true);
                      onStartExplore?.();
                    }, 80);
                  }}
                  className="clip-cut inline-flex min-h-[46px] items-center gap-2.5 bg-signal px-6 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase hover:bg-signal-hi cursor-pointer"
                >
                  <Compass className="h-4 w-4" strokeWidth={2} />
                  <span>Enter Bridge Exploration</span>
                </button>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <p className="font-mono text-[10px] tracking-[0.16em] text-sage uppercase">
                  MISSION DOSSIERS (07)
                </p>
                <div className="divide-y divide-grid border-y border-grid">
                  {PROJECTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigateMission(p.slug)}
                      className="group flex w-full items-center justify-between gap-4 px-2 py-3.5 text-left hover:bg-surface/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="font-mono text-[11px] text-signal font-tabular">
                          MSN-{p.index}
                        </span>
                        <span className="font-display text-xl font-bold uppercase text-ink-primary group-hover:text-signal truncate">
                          {p.title}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-ink-muted uppercase group-hover:text-sage">
                        <span className="hidden sm:inline">{p.category}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-grid pt-5 font-mono text-[11px] uppercase">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTerminal();
                }}
                className="inline-flex items-center gap-2 border border-grid bg-surface px-4 py-2 text-sage hover:border-signal hover:text-signal cursor-pointer"
              >
                <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Command Terminal [/]</span>
              </button>

              <div className="flex flex-wrap items-center gap-6 text-ink-secondary">
                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-signal">
                  GitHub ↗
                </a>
                <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-signal">
                  LinkedIn ↗
                </a>
                <span className="text-ink-muted">{PROFILE.locationCompact}</span>
              </div>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
