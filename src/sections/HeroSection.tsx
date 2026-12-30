import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import {
  ArrowDown,
  ArrowLeft,
  MousePointerClick,
  Play,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useInViewport } from '../hooks/useInViewport';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  EASE_EDITORIAL,
  scrollState,
  type HoverTarget,
} from '../lib/sceneState';
import { carrierAudio } from '../lib/carrierAudio';
import { scrollToTarget, setSmoothScrollPaused } from '../lib/scroll';
import {
  CarrierVideoStage,
  type ActiveVista,
  type VideoStationHotspot,
} from '../components/media/CarrierVideoStage';

interface HeroSectionProps {
  exploreSignal?: number;
  onExploreChange?: (exploring: boolean) => void;
}

export function HeroSection({ exploreSignal = 0, onExploreChange }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useInViewport(sectionRef, '80px');
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reduced = useReducedMotion();

  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<'title' | 'explore'>('title');
  const [exploreVista, setExploreVista] = useState<ActiveVista>('bridge');
  const [activeVista, setActiveVista] = useState<ActiveVista>('ship');
  const [exploreProgress, setExploreProgress] = useState(0);
  const [hoverTarget, setHoverTarget] = useState<HoverTarget | null>(null);
  const [diveStation, setDiveStation] = useState<VideoStationHotspot | null>(null);
  const [shutterPhase, setShutterPhase] = useState<'idle' | 'closing' | 'opening'>('idle');
  const [enteredFromBridge, setEnteredFromBridge] = useState(false);
  const diveTimerRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      diveTimerRef.current.forEach((id) => window.clearTimeout(id));
      diveTimerRef.current = [];
    };
  }, []);

  // Push / sync #bridge history entry so hitting Back from any section returns INSIDE the spaceship!
  const openBridge = useCallback((pushHistory = true) => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setHoverTarget(null);
    setDiveStation(null);
    setShutterPhase('idle');
    setExploreVista('bridge');
    setExploreProgress(0);
    setEnteredFromBridge(false);
    setMode('explore');
    if (pushHistory && window.location.hash !== '#bridge') {
      window.history.pushState({ view: 'bridge' }, '', '#bridge');
    }
  }, []);

  const exitToOuterShip = useCallback(() => {
    setHoverTarget(null);
    setDiveStation(null);
    setShutterPhase('idle');
    setEnteredFromBridge(false);
    setMode('title');
    if (window.location.hash === '#bridge') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    scrollToTarget(0, true, false);
  }, []);

  // Sync directly with browser Back / Forward buttons + direct /#bridge reload
  useEffect(() => {
    const syncBridgeHistory = () => {
      const hash = window.location.hash;
      if (hash === '#bridge') {
        document.body.style.overflow = '';
        setSmoothScrollPaused(false);
        setHoverTarget(null);
        setDiveStation(null);
        setShutterPhase('idle');
        setExploreVista('bridge');
        setExploreProgress(0);
        setEnteredFromBridge(false);
        setMode('explore');
      } else {
        setMode((prev) => (prev === 'explore' ? 'title' : prev));
        if (!hash) {
          setEnteredFromBridge(false);
        }
      }
    };

    if (window.location.hash === '#bridge') {
      syncBridgeHistory();
    }
    window.addEventListener('popstate', syncBridgeHistory);
    return () => window.removeEventListener('popstate', syncBridgeHistory);
  }, []);

  // Trigger explore mode when user clicks EXPLORE in top Header
  useEffect(() => {
    if (exploreSignal > 0) {
      openBridge(true);
    }
  }, [exploreSignal, openBridge]);

  useEffect(() => {
    if (mode !== 'title' || reduced || isMobile) return;
    const onMove = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mode, reduced, isMobile]);

  useEffect(() => {
    const isExploring = mode === 'explore';
    onExploreChange?.(isExploring);
    setSmoothScrollPaused(isExploring);

    if (isExploring) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          exitToOuterShip();
        }
      };

      // Smooth mouse-wheel / trackpad & touch-swipe scrolling inside the spaceship!
      const onWheel = (e: WheelEvent) => {
        const target = e.target as HTMLElement | null;
        if (target?.tagName === 'INPUT') return;
        e.preventDefault();
        setExploreProgress((prev) => Math.max(0, Math.min(1, prev + e.deltaY * 0.0009)));
      };

      let lastTouchY: number | null = null;
      const onTouchStart = (e: TouchEvent) => {
        if (e.touches.length === 1) lastTouchY = e.touches[0].clientY;
      };
      const onTouchMove = (e: TouchEvent) => {
        if (lastTouchY === null || e.touches.length !== 1) return;
        const target = e.target as HTMLElement | null;
        if (target?.tagName === 'INPUT') return;
        const currentY = e.touches[0].clientY;
        const dy = lastTouchY - currentY;
        lastTouchY = currentY;
        e.preventDefault();
        setExploreProgress((prev) => Math.max(0, Math.min(1, prev + dy * 0.0022)));
      };
      const onTouchEnd = () => {
        lastTouchY = null;
      };

      window.addEventListener('keydown', onKey);
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('touchend', onTouchEnd, { passive: true });
      return () => {
        document.body.style.overflow = prev;
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
      };
    }

    return () => setSmoothScrollPaused(false);
  }, [mode, onExploreChange, exitToOuterShip]);

  const enterSection = useCallback((selector: string) => {
    document.body.style.overflow = '';
    setSmoothScrollPaused(false);
    setMode('title');
    setHoverTarget(null);
    setDiveStation(null);
    window.requestAnimationFrame(() => {
      scrollToTarget(selector, true);
    });
  }, []);

  const handleDiveToStation = useCallback(
    (station: VideoStationHotspot) => {
      if (diveStation) return;
      carrierAudio.playConfirm();
      setHoverTarget(null);

      // Reduced motion: skip zoom animation and jump cleanly inside the section
      if (reduced) {
        document.body.style.overflow = '';
        setSmoothScrollPaused(false);
        setEnteredFromBridge(true);
        setMode('title');
        if (station.href.startsWith('/')) {
          setLocation(station.href);
        } else {
          window.requestAnimationFrame(() => scrollToTarget(station.href, true, true));
        }
        return;
      }

      // Ensure #bridge sits directly behind the destination hash in browser history
      if (window.location.hash !== '#bridge') {
        window.history.pushState({ view: 'bridge' }, '', '#bridge');
      }

      // Smooth in-ship dive transition: zoom straight into the clicked console,
      // close minimal obsidian shutter, unlock & teleport cleanly inside section, then dissolve in.
      diveTimerRef.current.forEach((id) => window.clearTimeout(id));
      diveTimerRef.current = [];

      setExploreVista('bridge');
      setExploreProgress(station.focusProgress);
      setDiveStation(station);

      const tClose = window.setTimeout(() => setShutterPhase('closing'), 160);
      const tJump = window.setTimeout(() => {
        // Synchronously unlock body + Lenis BEFORE jumping so scroll never silently fails!
        document.body.style.overflow = '';
        setSmoothScrollPaused(false);
        setEnteredFromBridge(true);
        setMode('title');
        if (station.href.startsWith('/')) {
          setLocation(station.href);
          setDiveStation(null);
          setShutterPhase('opening');
        } else {
          scrollToTarget(station.href, true, true);
          // Second frame lock ensures layout height after exiting explore mode matches target top
          window.requestAnimationFrame(() => {
            scrollToTarget(station.href, true, false);
            setDiveStation(null);
            setShutterPhase('opening');
          });
        }
      }, 560);
      const tDone = window.setTimeout(() => setShutterPhase('idle'), 960);

      diveTimerRef.current = [tClose, tJump, tDone];
    },
    [diveStation, reduced, setLocation]
  );

  const exploring = mode === 'explore';

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="DEVELOPER — The Command Carrier"
      className="relative flex min-h-[100svh] flex-col justify-between bg-transparent"
    >
      {/* Persistent Zero-Lag Scroll-Scrubbed Cabin Video Stage (01 -> 06) */}
      <div
        className={`fixed inset-0 z-0 ${
          exploring ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <CarrierVideoStage
          mode={mode}
          exploreVista={exploreVista}
          compact={isMobile}
          reducedMotion={reduced}
          exploreProgress={exploreProgress}
          diveTarget={diveStation}
          onExploreProgressChange={setExploreProgress}
          onSelectStation={handleDiveToStation}
          onHoverTarget={setHoverTarget}
          onVistaChange={setActiveVista}
        />
      </div>

      {/* Cinematic In-Ship Entry Shutter (valid Tailwind v4 arbitrary durations!) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-[#0F1923] transition-opacity ${
          shutterPhase === 'closing'
            ? 'opacity-100 duration-[360ms]'
            : shutterPhase === 'opening'
              ? 'opacity-0 duration-[340ms]'
              : 'opacity-0 duration-150'
        }`}
      >
        {diveStation && (
          <div className="text-center font-mono uppercase">
            <p className="text-[10px] tracking-[0.26em] text-signal">
              // ENTERING {diveStation.code}
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold tracking-[0.06em] text-ink-primary sm:text-5xl">
              {diveStation.label}
            </p>
          </div>
        )}
      </div>

      {/* Crisp obsidian-navy edge readability gradient preserving full center video clarity */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[1] transition-opacity duration-300 ${
          exploring ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1923]/68 via-[#0F1923]/12 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1923]/54 via-transparent to-[#0F1923]/28" />
      </div>

      <AnimatePresence mode="wait">
        {!exploring ? (
          <m.div
            key="carrier-title"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reduced ? 0.1 : 0.36, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 flex min-h-[100svh] flex-col justify-between pt-16"
          >
            {/* Middle Hero Lockup + Right Edge Motto */}
            <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-between px-5 py-8 sm:px-8 lg:px-12">
              <div className="pointer-events-auto max-w-xl">
                <p className="mb-3 font-mono text-xs tracking-[0.18em] text-ink-secondary uppercase">
                  <span className="text-signal">//</span> {PROFILE.callsign} — THE COMMAND CARRIER
                </p>

                <h1 className="font-display text-[clamp(3.6rem,9.2vw,7.75rem)] font-extrabold leading-[0.86] tracking-[0.015em] text-ink-primary uppercase">
                  <span className="block">ASLAM</span>
                  <span className="block">HUSSAIN</span>
                </h1>

                <p className="mt-4 font-sans text-base font-medium text-ink-primary sm:text-lg">
                  Software Developer <span className="mx-1.5 text-signal">|</span> AI/ML Engineer
                </p>
                <p className="mt-1 font-mono text-[11px] tracking-[0.1em] text-ink-secondary uppercase">
                  Generative AI Enthusiast · Gaming &amp; Esports Enthusiast
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      carrierAudio.playConfirm();
                      openBridge(true);
                    }}
                    className="clip-cut group inline-flex min-h-[48px] items-center gap-2.5 bg-signal px-7 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase transition-colors hover:bg-signal-hi cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Start Experience</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => enterSection('#about')}
                    className="clip-cut-sm inline-flex min-h-[48px] items-center gap-2 border border-ink-primary/35 bg-void/70 px-6 py-3 font-mono text-xs tracking-[0.14em] text-ink-primary uppercase backdrop-blur-sm transition-colors hover:border-sage hover:text-sage cursor-pointer"
                  >
                    <span>View Portfolio</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Subtle right-edge motto */}
              <div className="hidden lg:flex flex-col items-end border-r-2 border-signal pr-4 font-display text-lg font-bold tracking-[0.18em] text-ink-primary/90 uppercase leading-tight">
                <span>Code.</span>
                <span>Create.</span>
                <span>Play.</span>
              </div>
            </div>

            {/* Clean minimal scroll cue aligned to the master grid edge */}
            <div className="pointer-events-auto mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 pb-7 sm:px-8 lg:px-12">
              <button
                type="button"
                onClick={() => enterSection('#about')}
                className="group inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.18em] text-ink-secondary uppercase transition-colors hover:text-ink-primary cursor-pointer"
              >
                <span className="h-[1px] w-7 bg-signal transition-all group-hover:w-10" />
                <span>Scroll to Enter</span>
                <ArrowDown className="h-3 w-3 text-signal transition-transform group-hover:translate-y-0.5" />
              </button>
              <span className="hidden font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase sm:inline">
                USV-01 // {activeVista === 'ship' ? 'DEEP SPACE CARRIER' : 'COMMAND BRIDGE'}
              </span>
            </div>
          </m.div>
        ) : (
          /* ── EXPLORE MODE: Interactive Cabin Scrubber & Clickable Stations (No Pointer Lock) ── */
          <m.div
            key="carrier-explore"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.3, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 flex h-[100svh] flex-col justify-between p-4 sm:p-6 lg:p-8"
          >
            {/* Top HUD controls aligned cleanly inside viewport margins */}
            <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={exitToOuterShip}
                className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 border border-grid bg-[#0F1923]/94 px-4 py-2 font-mono text-[11px] tracking-[0.12em] text-ink-primary uppercase hover:border-signal hover:text-signal cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Bridge Menu</span>
              </button>

              <div className="flex items-center gap-2">
                <div className="hidden xl:inline-flex min-h-[42px] items-center gap-2 border border-grid bg-[#0F1923]/94 px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] text-ink-secondary uppercase">
                  <MousePointerClick className="h-3.5 w-3.5 text-sage" />
                  <span>Scroll inside cabin · Click any console</span>
                </div>
              </div>
            </div>

            {/* Bottom HUD: subtle active station readout (wheel/touch scroll still controls cabin depth!) */}
            <div className="mx-auto flex w-full max-w-[1440px] items-end justify-start">
              <div className="hidden sm:flex items-center gap-2.5 border border-grid bg-[#0F1923]/94 px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className="h-1.5 w-1.5 bg-signal" />
                <span className="text-ink-muted">SYSTEM:</span>
                <span className="text-ink-primary">
                  {hoverTarget
                    ? `${hoverTarget.code} / ${hoverTarget.label}`
                    : 'SELECT CONSOLE TO ENTER'}
                </span>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
      {/* Floating "Back to Bridge" button shown when user entered a section from inside the spaceship */}
      {!exploring && enteredFromBridge && (
        <button
          type="button"
          onClick={() => {
            carrierAudio.playConfirm();
            if (window.history.length > 1) {
              window.history.back();
            } else {
              openBridge(true);
            }
          }}
          className="clip-cut-sm fixed right-5 bottom-5 z-40 inline-flex min-h-[44px] items-center gap-2 border border-signal bg-[#0F1923]/95 px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.13em] text-ink-primary uppercase transition-colors hover:bg-signal hover:text-void cursor-pointer sm:right-8 sm:bottom-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Bridge</span>
        </button>
      )}
    </section>
  );
}
