import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { carrierAudio } from '../../lib/carrierAudio';
import { scrollToTarget } from '../../lib/scroll';

interface HeaderProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
  onStartExplore?: () => void;
  hidden?: boolean;
}

/**
 * Command Carrier Top Navigation Bar (inspired by AAA game title-screen HUD):
 * Left: AH monogram + ASLAM HUSSAIN
 * Center: HOME | EXPLORE | DIRECT ACCESS
 * Right: PLAYER 01 indicator + MAP toggle on mobile
 */
export function Header({ menuOpen, onToggleMenu, onStartExplore, hidden = false }: HeaderProps) {
  const [location, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const p = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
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

  const goHome = () => {
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => scrollToTarget(0, true), 40);
      return;
    }
    scrollToTarget(0);
  };

  const goExplore = () => {
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => onStartExplore?.(), 120);
      return;
    }
    scrollToTarget(0, true);
    onStartExplore?.();
  };

  const goSection = (selector: string) => {
    if (location !== '/') {
      setLocation('/');
      window.setTimeout(() => scrollToTarget(selector), 120);
      return;
    }
    scrollToTarget(selector);
  };

  const isHomeActive = location === '/' && !scrolled;

  return (
    <header
      aria-hidden={hidden}
      className={`fixed inset-x-0 top-0 z-50 h-16 transition-all duration-300 ${
        hidden ? 'pointer-events-none opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'
      } ${
        scrolled || menuOpen
          ? 'bg-void/94 border-b border-grid backdrop-blur-md'
          : 'bg-gradient-to-b from-[#0F1923]/88 to-transparent border-b border-grid/30'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:bg-signal focus:text-void focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand: Custom AH Geometric Monogram + ASLAM HUSSAIN */}
        <button
          type="button"
          onClick={goHome}
          className="group flex items-center gap-3 text-left cursor-pointer"
          aria-label="Aslam Hussain — Command Bridge Home"
        >
          <svg
            viewBox="0 0 36 28"
            className="h-6 w-8 shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <path d="M2 25L11 3H15L20 17" stroke="#FF4655" strokeWidth="3.2" strokeLinecap="square" />
            <line x1="6.5" y1="18" x2="17" y2="18" stroke="#FF4655" strokeWidth="2.6" />
            <path d="M22 3V25M33 3V25M22 14H33" stroke="#ECE8E1" strokeWidth="3" strokeLinecap="square" />
          </svg>
          <span className="font-display text-lg font-bold tracking-[0.12em] text-ink-primary uppercase whitespace-nowrap">
            {PROFILE.shortName}
          </span>
        </button>

        {/* Center Navigation: HOME | Direct Sector Links (lg+) | EXPLORE | DIRECT ACCESS */}
        <nav aria-label="Primary carrier navigation" className="hidden md:flex items-center gap-6 lg:gap-7">
          <button
            type="button"
            onClick={goHome}
            className={`relative py-1 font-mono text-[11px] font-medium tracking-[0.16em] uppercase transition-colors cursor-pointer ${
              isHomeActive ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <span>Bridge</span>
            {isHomeActive && (
              <span className="absolute inset-x-0 -bottom-1 h-[2px] bg-signal" aria-hidden="true" />
            )}
          </button>

          <div className="hidden lg:flex items-center gap-6 border-x border-grid/50 px-6">
            {[
              { label: 'Quarters', href: '#about' },
              { label: 'Hangar', href: '#work' },
              { label: 'Armory', href: '#capabilities' },
              { label: 'Comms', href: '#contact' },
            ].map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => goSection(item.href)}
                className="py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-ink-secondary uppercase transition-colors hover:text-ink-primary cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={goExplore}
            className="relative py-1 font-mono text-[11px] font-medium tracking-[0.16em] text-ink-secondary uppercase transition-colors hover:text-sage cursor-pointer"
          >
            Explore
          </button>

          <button
            type="button"
            onClick={onToggleMenu}
            aria-expanded={menuOpen}
            aria-controls="carrier-map-overlay"
            className="relative py-1 font-mono text-[11px] font-medium tracking-[0.16em] text-ink-secondary uppercase transition-colors hover:text-signal cursor-pointer"
          >
            Map
          </button>
        </nav>

        {/* Right: Audio toggle + PLAYER 01 Badge + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setAudioOn(carrierAudio.toggle())}
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Mute ambient bridge audio' : 'Enable ambient bridge audio'}
            title={audioOn ? 'Mute bridge audio' : 'Enable ambient bridge audio'}
            className={`inline-flex h-8 w-8 sm:w-auto sm:px-2.5 items-center justify-center gap-1.5 border font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
              audioOn
                ? 'border-sage bg-sage/15 text-sage'
                : 'border-grid bg-surface/90 text-ink-muted hover:border-sage hover:text-ink-primary'
            }`}
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden lg:inline">{audioOn ? 'SFX ON' : 'SFX'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMenu}
            className="hidden sm:inline-flex items-center gap-2 border border-grid bg-surface/90 px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-signal cursor-pointer"
            title="Open carrier navigation map [M]"
          >
            <span className="h-1.5 w-1.5 bg-signal" aria-hidden="true" />
            <span>{PROFILE.callsign}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMenu}
            aria-expanded={menuOpen}
            aria-controls="carrier-map-overlay"
            aria-label={menuOpen ? 'Close carrier menu' : 'Open carrier menu'}
            className="inline-flex md:hidden h-10 items-center gap-2 border border-grid bg-surface/90 px-3 font-mono text-[10px] tracking-[0.14em] text-ink-primary uppercase cursor-pointer"
          >
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scroll progress hairline */}
      <div
        ref={progressRef}
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-signal"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />
    </header>
  );
}
