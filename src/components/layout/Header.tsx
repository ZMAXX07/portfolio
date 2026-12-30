import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../../data/profile';
import { scrollToTarget } from '../../lib/scroll';

interface HeaderProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
  onOpenTerminal: () => void;
  hidden?: boolean;
}

export function Header({ menuOpen, onToggleMenu, onOpenTerminal, hidden = false }: HeaderProps) {
  const [location, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 60);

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
    <header
      aria-hidden={hidden}
      className={`fixed inset-x-0 top-0 z-50 h-16 transition-all duration-300 ${
        hidden ? 'pointer-events-none opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'
      } ${
        scrolled || menuOpen
          ? 'bg-void/90 backdrop-blur-md border-b border-grid'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-signal focus:text-void focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12 xl:px-16">
        <button
          type="button"
          onClick={handleBrand}
          className="group flex items-center gap-2.5 text-left cursor-pointer"
          aria-label="Aslam Hussain — Back to top"
        >
          <span
            className="inline-block h-2.5 w-2.5 bg-signal transition-transform duration-300 group-hover:rotate-45"
            aria-hidden="true"
          />
          <span className="font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-ink-primary uppercase whitespace-nowrap">
            {PROFILE.shortName}
          </span>
          <span className="hidden sm:inline font-mono text-[11px] text-ink-muted tracking-[0.08em]">
            / 01
          </span>
        </button>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-9">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="link-editorial font-mono text-[11px] tracking-[0.12em] text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
            >
              <span className="text-ink-muted">{item.index}</span>
              <span>{item.label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={onOpenTerminal}
            className="font-mono text-[11px] tracking-[0.1em] text-sage hover:text-signal transition-colors border border-grid hover:border-signal/70 px-2.5 py-1 cursor-pointer"
            title="Open terminal overlay (Shortcut: /)"
            aria-label="Open interactive terminal"
          >
            &gt;_
          </button>
        </nav>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-3">
          <button
            type="button"
            onClick={onToggleMenu}
            className="flex h-11 items-center gap-2 px-2 font-mono text-[11px] tracking-[0.12em] text-ink-primary cursor-pointer"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
            {menuOpen ? <X className="h-4 w-4" strokeWidth={1.75} /> : <Menu className="h-4 w-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Scroll progress hairline (GPU scaleX, zero React re-renders) */}
      <div
        ref={progressRef}
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-signal"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />
    </header>
  );
}
