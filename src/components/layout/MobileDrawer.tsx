import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ArrowUpRight, Terminal, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../../data/profile';
import { PROJECTS } from '../../data/projects';
import { EASE_EDITORIAL } from '../../lib/sceneState';
import { scrollToTarget } from '../../lib/scroll';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenTerminal: () => void;
}

/**
 * Full-screen Tactical Pause / Sector Map overlay (accessible on both
 * Desktop via [M] / MAP button and Mobile via SECTORS button).
 */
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

  const navigateSection = (id: string) => {
    onClose();
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => scrollToTarget(`#${id}`), 160);
      return;
    }
    window.setTimeout(() => scrollToTarget(`#${id}`), 70);
  };

  const navigateMission = (slug: string) => {
    onClose();
    setLocation(`/work/${slug}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          id="tactical-pause-map"
          role="dialog"
          aria-modal="true"
          aria-label="Headquarters sector map"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-[70] overflow-y-auto bg-void/98 backdrop-blur-md"
        >
          <div className="bg-blueprint pointer-events-none fixed inset-0 opacity-60" aria-hidden="true" />

          <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
            {/* Pause Map Top Bar */}
            <div className="flex items-center justify-between border-b border-grid pb-5">
              <div className="flex items-center gap-3 font-mono text-xs tracking-[0.16em] uppercase">
                <span className="h-2.5 w-2.5 bg-signal" aria-hidden="true" />
                <span className="text-ink-primary">{PROFILE.callsign}</span>
                <span className="text-grid">//</span>
                <span className="text-sage">HEADQUARTERS MAP</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center gap-2 border border-grid bg-surface px-4 font-mono text-[11px] tracking-[0.14em] text-ink-primary uppercase hover:border-signal hover:text-signal cursor-pointer"
              >
                <span>Resume</span>
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Two-column Sector + Mission Quick-Index */}
            <div className="my-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="mb-4 font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
                  HQ SECTORS
                </p>
                <nav aria-label="HQ sectors" className="divide-y divide-grid border-y border-grid">
                  <button
                    type="button"
                    onClick={() => navigateSection('top')}
                    className="group flex w-full items-baseline justify-between py-4 text-left cursor-pointer hover:bg-surface/60 px-2 transition-colors"
                  >
                    <span className="font-display text-3xl font-bold uppercase tracking-tight text-ink-primary group-hover:text-signal sm:text-4xl">
                      Core Atrium
                    </span>
                    <span className="font-mono text-xs text-ink-muted font-tabular">SEC-00</span>
                  </button>
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateSection(item.id)}
                      className="group flex w-full items-baseline justify-between py-4 text-left cursor-pointer hover:bg-surface/60 px-2 transition-colors"
                    >
                      <div>
                        <span className="font-display text-3xl font-bold uppercase tracking-tight text-ink-primary group-hover:text-signal sm:text-4xl">
                          {item.sectorName}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-ink-muted font-tabular">
                        SEC-{item.index}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="lg:col-span-6">
                <p className="mb-4 font-mono text-[10px] tracking-[0.16em] text-sage uppercase">
                  MISSION DOSSIERS (07)
                </p>
                <div className="divide-y divide-grid border-y border-grid">
                  {PROJECTS.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => navigateMission(proj.slug)}
                      className="group flex w-full items-center justify-between gap-4 py-3.5 text-left px-2 hover:bg-surface/60 transition-colors cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="font-mono text-[11px] text-signal font-tabular">
                          {proj.index}
                        </span>
                        <span className="font-display text-xl font-semibold uppercase text-ink-primary group-hover:text-signal truncate">
                          {proj.title}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-ink-muted uppercase group-hover:text-sage">
                        <span className="hidden sm:inline">{proj.category}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer actions */}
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
