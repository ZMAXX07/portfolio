import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  MousePointerClick,
  Play,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { CARRIER_LOCATIONS, DECK_NAV_LOCATIONS, type CarrierLocation, type CarrierLocationId } from '../data/carrier';
import { useInViewport } from '../hooks/useInViewport';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  carrierState,
  EASE_EDITORIAL,
  getDeviceTier,
  scrollState,
  supportsWebGL,
  type HoverTarget,
} from '../lib/sceneState';
import { carrierAudio } from '../lib/carrierAudio';
import { scrollToTarget, setSmoothScrollPaused } from '../lib/scroll';
import { BlenderCarrierFallback } from '../components/three/BlenderCarrierFallback';

const BlenderCarrierScene = lazy(() => import('../components/three/BlenderCarrierScene'));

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
  const [enable3D, setEnable3D] = useState(false);
  const [mode, setMode] = useState<'title' | 'explore'>('title');
  const [focusLocation, setFocusLocation] = useState<CarrierLocationId | null>(null);
  const [nearLocation, setNearLocation] = useState<CarrierLocation | null>(null);
  const [hoverTarget, setHoverTarget] = useState<HoverTarget | null>(null);
  const [fallbackIdx, setFallbackIdx] = useState(0);

  // Trigger explore mode when user clicks EXPLORE in top Header
  useEffect(() => {
    if (exploreSignal > 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setNearLocation(null);
      setHoverTarget(null);
      carrierState.nearLocation = null;
      setFocusLocation(null);
      setMode('explore');
    }
  }, [exploreSignal]);

  useEffect(() => {
    if (reduced || !supportsWebGL()) return;
    if (getDeviceTier() === 'low' && isMobile) return;
    const id = window.requestAnimationFrame(() => setEnable3D(true));
    return () => window.cancelAnimationFrame(id);
  }, [reduced, isMobile]);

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
          setHoverTarget(null);
          setMode('title');
        }
      };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = prev;
        window.removeEventListener('keydown', onKey);
        carrierState.moveX = 0;
        carrierState.moveZ = 0;
      };
    }

    return () => setSmoothScrollPaused(false);
  }, [mode, onExploreChange]);

  useEffect(() => {
    carrierState.onTelemetry = (t) => {
      setNearLocation((prev) => {
        if ((prev?.id ?? null) === t.nearLocation) return prev;
        return t.nearLocation ? CARRIER_LOCATIONS.find((l) => l.id === t.nearLocation) ?? null : null;
      });
    };
    return () => {
      carrierState.onTelemetry = null;
    };
  }, []);

  const enterSection = useCallback((selector: string) => {
    setMode('title');
    setFocusLocation(null);
    setHoverTarget(null);
    window.setTimeout(() => scrollToTarget(selector), 80);
  }, []);

  const handleSelectTarget = useCallback(
    (href: string) => {
      carrierAudio.playConfirm();
      setMode('title');
      setFocusLocation(null);
      setHoverTarget(null);
      if (href.startsWith('/')) {
        setLocation(href);
      } else {
        window.setTimeout(() => scrollToTarget(href), 80);
      }
    },
    [setLocation]
  );

  const setMove = (axis: 'x' | 'z', value: number) => {
    if (axis === 'x') carrierState.moveX = value;
    else carrierState.moveZ = value;
  };

  const exploring = mode === 'explore';
  const usingLegacy3D = enable3D;
  const showTouch = false;

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="PLAYER 01 — The Command Carrier"
      className="relative flex min-h-[100svh] flex-col justify-between bg-transparent"
    >
      {/* Persistent Fixed Full-Page 3D Scroll-Driven Canvas (stays live across LOC-01 -> LOC-06!) */}
      <div
        className={`fixed inset-0 z-0 ${
          exploring ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {enable3D ? (
          <Suspense fallback={<BlenderCarrierFallback mode={mode} />}>
            <BlenderCarrierScene
              mode={mode}
              focusLocation={focusLocation}
              compact={isMobile}
              active={true}
              reducedMotion={reduced}
              onSelectTarget={handleSelectTarget}
              onHoverTarget={setHoverTarget}
            />
          </Suspense>
        ) : (
          <BlenderCarrierFallback mode={mode} />
        )}
      </div>

      {/* Subtle Valorant obsidian-navy gradient keeping left title crisp while 3D animates behind */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[1] transition-opacity duration-500 ${
          exploring ? 'opacity-10' : 'opacity-100'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1923]/84 via-[#0F1923]/28 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1923]/72 via-transparent to-[#0F1923]/40" />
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
                      setNearLocation(null);
                      setHoverTarget(null);
                      carrierState.nearLocation = null;
                      setFocusLocation(null);
                      setMode('explore');
                    }}
                    className="clip-cut group inline-flex min-h-[48px] items-center gap-2.5 bg-signal px-7 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase transition-colors hover:bg-signal-hi cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Start Experience</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => enterSection('#work')}
                    className="clip-cut-sm inline-flex min-h-[48px] items-center gap-2 border border-ink-primary/35 bg-void/70 px-6 py-3 font-mono text-xs tracking-[0.14em] text-ink-primary uppercase backdrop-blur-sm transition-colors hover:border-sage hover:text-sage cursor-pointer"
                  >
                    <span>View Portfolio</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Subtle right-edge motto from reference art direction */}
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
                USV-01 // ORBITAL VIEW
              </span>
            </div>
          </m.div>
        ) : (
          /* ── EXPLORE MODE: Interactive First-Person Command Bridge ── */
          <m.div
            key="carrier-explore"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.3, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 flex h-[100svh] flex-col justify-between p-4 sm:p-6 lg:p-8"
          >
            {/* Top HUD controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setHoverTarget(null);
                  setMode('title');
                }}
                className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 border border-grid bg-void/88 px-4 py-2 font-mono text-[11px] tracking-[0.12em] text-ink-primary uppercase backdrop-blur-sm hover:border-signal hover:text-signal cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Bridge Menu</span>
              </button>

              <div className="hidden lg:flex items-center gap-2.5 border border-grid bg-void/85 px-4 py-2 font-mono text-[10px] tracking-[0.14em] uppercase backdrop-blur-sm">
                <span className="h-1.5 w-1.5 bg-sage" />
                <span className="text-ink-muted">LOCATION:</span>
                <span className="text-ink-primary">
                  {hoverTarget
                    ? `${hoverTarget.code} / ${hoverTarget.label}`
                    : nearLocation
                      ? `${nearLocation.code} / ${nearLocation.label}`
                      : 'LOC-02 / COMMAND BRIDGE'}
                </span>
              </div>

                <div className="flex items-center gap-2">
                {usingLegacy3D && (
                  <div className="hidden md:inline-flex min-h-[42px] items-center gap-2 border border-grid bg-void/85 px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] text-ink-secondary uppercase backdrop-blur-sm">
                    <MousePointerClick className="h-3.5 w-3.5 text-sage" />
                    <span>Click stations to open · Drag to look</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => enterSection('#work')}
                  className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 bg-signal px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-void uppercase hover:bg-signal-hi cursor-pointer"
                >
                  <span>Missions</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Non-WebGL / Reduced-Motion Fallback Interactive Deck Console */}
            {!usingLegacy3D && (
              <div className="pointer-events-auto mx-auto my-auto w-full max-w-2xl border border-grid bg-surface/94 p-6 backdrop-blur-md sm:p-8">
                <p className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
                  COMMAND CARRIER // LOCATION DIRECTORY
                </p>
                <div className="mt-4 flex flex-wrap gap-2 border-b border-grid pb-4">
                  {DECK_NAV_LOCATIONS.map((loc, idx) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setFallbackIdx(idx)}
                      className={`min-h-[38px] border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase cursor-pointer ${
                        fallbackIdx === idx
                          ? 'border-signal bg-signal text-void font-semibold'
                          : 'border-grid text-ink-secondary hover:border-sage'
                      }`}
                    >
                      {loc.shortLabel}
                    </button>
                  ))}
                </div>
                {(() => {
                  const loc = DECK_NAV_LOCATIONS[fallbackIdx];
                  return (
                    <div className="mt-5 space-y-3">
                      <p className="font-mono text-[10px] text-sage uppercase">{loc.code} // {loc.subtitle}</p>
                      <h2 className="font-display text-3xl font-bold uppercase text-ink-primary">{loc.label}</h2>
                      <p className="font-sans text-sm leading-relaxed text-ink-secondary">{loc.summary}</p>
                      <button
                        type="button"
                        onClick={() => enterSection(loc.targetSection)}
                        className="clip-cut-sm mt-3 inline-flex min-h-[44px] items-center gap-2 bg-signal px-5 py-2.5 font-mono text-xs font-semibold tracking-[0.12em] text-void hover:bg-signal-hi uppercase cursor-pointer"
                      >
                        <span>Open Location</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Bottom Controls + Hover Target / Proximity Briefing Card + Telemetry */}
            <div className="flex flex-col gap-3">
              <AnimatePresence mode="wait">
                {usingLegacy3D && hoverTarget ? (
                  <m.button
                    key={`hover-${hoverTarget.code}-${hoverTarget.href}`}
                    type="button"
                    onClick={() => handleSelectTarget(hoverTarget.href)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                    className="pointer-events-auto mx-auto flex w-full max-w-md items-center justify-between gap-4 border border-signal bg-void/94 px-5 py-3 text-left backdrop-blur-md hover:bg-surface cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.14em] text-signal uppercase">
                        {hoverTarget.code} // TARGET LOCKED
                      </p>
                      <p className="truncate font-display text-lg font-bold tracking-wide text-ink-primary uppercase">
                        {hoverTarget.label}
                      </p>
                    </div>
                    <span className="clip-cut-sm inline-flex shrink-0 items-center gap-1.5 bg-signal px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.12em] text-void uppercase">
                      <span>Open</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </m.button>
                ) : (
                  usingLegacy3D &&
                  nearLocation && (
                    <m.div
                      key={nearLocation.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                      className="pointer-events-auto mx-auto w-full max-w-lg border border-grid border-l-4 border-l-signal bg-void/92 px-5 py-4 backdrop-blur-md"
                    >
                      <p className="font-mono text-[10px] tracking-[0.14em] text-signal uppercase">
                        {nearLocation.code} // {nearLocation.label}
                      </p>
                      <p className="mt-1 font-sans text-xs leading-relaxed text-ink-secondary">
                        {nearLocation.summary}
                      </p>
                      <div className="mt-3 flex justify-end border-t border-grid pt-3">
                        <button
                          type="button"
                          onClick={() => enterSection(nearLocation.targetSection)}
                          className="clip-cut-sm inline-flex items-center gap-1.5 bg-signal px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.12em] text-void hover:bg-signal-hi uppercase cursor-pointer"
                        >
                          <span>Enter {nearLocation.shortLabel}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                    </m.div>
                  )
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                {showTouch ? (
                  <div
                    className="pointer-events-auto grid grid-cols-3 gap-1.5 self-start select-none touch-none"
                    aria-label="Movement controls"
                  >
                    <div />
                    <button
                      type="button"
                      onPointerDown={() => setMove('z', 1)}
                      onPointerUp={() => setMove('z', 0)}
                      onPointerLeave={() => setMove('z', 0)}
                      onPointerCancel={() => setMove('z', 0)}
                      aria-label="Move forward"
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:bg-signal active:text-void backdrop-blur-sm"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <div />
                    <button
                      type="button"
                      onPointerDown={() => setMove('x', -1)}
                      onPointerUp={() => setMove('x', 0)}
                      onPointerLeave={() => setMove('x', 0)}
                      onPointerCancel={() => setMove('x', 0)}
                      aria-label="Move left"
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:bg-signal active:text-void backdrop-blur-sm"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={() => setMove('z', -1)}
                      onPointerUp={() => setMove('z', 0)}
                      onPointerLeave={() => setMove('z', 0)}
                      onPointerCancel={() => setMove('z', 0)}
                      aria-label="Move backward"
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:bg-signal active:text-void backdrop-blur-sm"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={() => setMove('x', 1)}
                      onPointerUp={() => setMove('x', 0)}
                      onPointerLeave={() => setMove('x', 0)}
                      onPointerCancel={() => setMove('x', 0)}
                      aria-label="Move right"
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:bg-signal active:text-void backdrop-blur-sm"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  usingLegacy3D && (
                    <div className="pointer-events-auto hidden md:flex items-center gap-1 border border-grid bg-void/88 p-1 backdrop-blur-sm">
                      {DECK_NAV_LOCATIONS.map((loc) => (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => enterSection(loc.targetSection)}
                          className={`px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                            nearLocation?.id === loc.id
                              ? 'bg-signal text-void font-semibold'
                              : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
                          }`}
                        >
                          {loc.shortLabel}
                        </button>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
