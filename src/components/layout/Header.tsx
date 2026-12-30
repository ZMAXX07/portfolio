import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { LayoutGrid, Terminal } from 'lucide-react';
import { NAV_ITEMS, PROFILE, SECTION_INDEX_ITEMS } from '../../data/profile';
import { scrollToTarget } from '../../lib/scroll';

interface HeaderProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
  onOpenTerminal: () => void;
  hidden?: boolean;
}

/**
 * BRAND-NEW AAA BOTTOM-ANCHORED COMMAND DOCK + CORNER TELEMETRY CHROME.
 * Replaces the old generic top horizontal navbar completely.
 */
export function Header({ menuOpen, onToggleMenu, onOpenTerminal, hidden = false }: HeaderProps) {
  const [location, setLocation] = useLocation();
  const [activeId, setActiveId] = useState<string>('top');
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [location]);

  // Live current-sector tracker
  useEffect(() => {
    if (location !== '/') {
      setActiveId('work');
      return;
    }

    const targets = SECTION_INDEX_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!targets.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [location]);

  const activeMeta = SECTION_INDEX_ITEMS.find((s) => s.id === activeId) ?? SECTION_INDEX_ITEMS[0];

  const handleNav = (id: string) => {
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => scrollToTarget(`#${id}`), 120);
      return;
    }
    scrollToTarget(`#${id}`);
  };

  const handleBrand = () => {
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => scrollToTarget(0, true), 40);
      return;
    }
    scrollToTarget(0);
  };

  return (
    <div
      aria-hidden={hidden}
      className={`transition-opacity duration-300 ${hidden ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:bg-signal focus:text-void focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      {/* Top-Left minimal Player 01 identity stamp */}
      <button
        type="button"
        onClick={handleBrand}
        aria-label="Aslam Hussain — Return to Atrium"
        className="fixed top-4 left-4 z-50 flex items-center gap-2.5 border border-grid bg-void/90 px-3.5 py-2 backdrop-blur-md transition-colors hover:border-signal cursor-pointer sm:top-5 sm:left-6"
      >
        <span className="h-2 w-2 bg-signal" aria-hidden="true" />
        <span className="font-display text-sm font-bold tracking-[0.14em] text-ink-primary uppercase whitespace-nowrap">
          {PROFILE.shortName}
        </span>
        <span className="hidden sm:inline border-l border-grid pl-2.5 font-mono text-[10px] tracking-[0.14em] text-sage">
          {PROFILE.callsign}
        </span>
      </button>

      {/* Top-Right Pause Map & Terminal triggers */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2 sm:top-5 sm:right-6">
        <button
          type="button"
          onClick={onOpenTerminal}
          className="hidden sm:inline-flex h-9 items-center gap-1.5 border border-grid bg-void/90 px-3 font-mono text-[10px] tracking-[0.12em] text-ink-secondary backdrop-blur-md transition-colors hover:border-signal hover:text-signal cursor-pointer uppercase"
          title="Open HQ command terminal (/)"
          aria-label="Open command terminal"
        >
          <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>CMD</span>
        </button>

        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-controls="tactical-pause-map"
          className="inline-flex h-9 items-center gap-2 border border-grid bg-void/90 px-3.5 font-mono text-[10px] font-medium tracking-[0.14em] text-ink-primary backdrop-blur-md transition-colors hover:border-signal hover:text-signal cursor-pointer uppercase"
        >
          <LayoutGrid className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
          <span>{menuOpen ? 'CLOSE' : 'MAP'}</span>
          <span className="hidden md:inline text-ink-muted">[M]</span>
        </button>
      </div>

      {/* Bottom-Anchored Floating Tactical Command Dock */}
      <nav
        aria-label="Headquarters command dock"
        className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none px-3 pb-3 sm:pb-4"
      >
        <div className="clip-dock pointer-events-auto relative flex items-center border border-grid bg-void/95 shadow-2xl shadow-black/40 backdrop-blur-md overflow-hidden">
          {/* Desktop full sector dock */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={handleBrand}
              className={`flex h-11 items-center gap-2 border-r border-grid px-4 font-mono text-[11px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                activeId === 'top'
                  ? 'bg-signal text-void font-semibold'
                  : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
              }`}
            >
              <span>00</span>
              <span>ATRIUM</span>
            </button>

            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex h-11 items-center gap-2 border-r border-grid px-4 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors last:border-r-0 cursor-pointer ${
                    isActive
                      ? 'bg-signal text-void font-semibold'
                      : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
                  }`}
                >
                  <span className={isActive ? 'text-void/75' : 'text-ink-muted'}>{item.index}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile compact active sector bar */}
          <div className="flex md:hidden items-center">
            <span className="flex h-11 items-center gap-2 border-r border-grid px-4 font-mono text-[11px] tracking-[0.12em] uppercase">
              <span className="h-1.5 w-1.5 bg-signal" aria-hidden="true" />
              <span className="text-ink-muted font-tabular">{activeMeta.index}</span>
              <span className="text-ink-primary font-medium">{activeMeta.label}</span>
            </span>
            <button
              type="button"
              onClick={onToggleMenu}
              className="flex h-11 items-center gap-2 bg-signal px-4 font-mono text-[11px] font-semibold tracking-[0.12em] text-void uppercase cursor-pointer"
            >
              <span>{menuOpen ? 'CLOSE' : 'SECTORS'}</span>
            </button>
          </div>

          {/* Live progress hairline along dock floor */}
          <div
            ref={progressRef}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-signal"
            style={{ transform: 'scaleX(0)' }}
            aria-hidden="true"
          />
        </div>
      </nav>
    </div>
  );
}
