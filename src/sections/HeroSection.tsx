import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ATRIUM_STATIONS, type AtriumStationMeta } from '../data/atrium';
import { useInViewport } from '../hooks/useInViewport';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { atriumState, EASE_EDITORIAL, getDeviceTier, scrollState, supportsWebGL } from '../lib/sceneState';
import { scrollToTarget, setSmoothScrollPaused } from '../lib/scroll';
import { AtriumFallback } from '../components/three/AtriumFallback';

const AtriumScene = lazy(() => import('../components/three/AtriumScene'));

interface HeroSectionProps {
  onExploreChange?: (exploring: boolean) => void;
}

export function HeroSection({ onExploreChange }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInViewport(sectionRef, '80px');
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isCoarsePointer = useMediaQuery('(pointer: coarse)');
  const reduced = useReducedMotion();

  const [enable3D, setEnable3D] = useState(false);
  const [mode, setMode] = useState<'title' | 'explore'>('title');
  const [nearStation, setNearStation] = useState<AtriumStationMeta | null>(null);
  const [fallbackStationIdx, setFallbackStationIdx] = useState(0);

  const coordsRef = useRef<HTMLSpanElement>(null);
  const headingRef = useRef<HTMLSpanElement>(null);

  // Defer 3D Atrium chunk mount until after initial paint (keeps LCP instant)
  useEffect(() => {
    if (reduced || !supportsWebGL()) return;
    if (getDeviceTier() === 'low' && isMobile) return;

    const id = window.requestAnimationFrame(() => {
      setEnable3D(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [reduced, isMobile]);

  // Pointer parallax in Title mode written directly to mutable store (zero React re-renders)
  useEffect(() => {
    if (mode !== 'title' || reduced || isMobile) return;
    const onMove = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mode, reduced, isMobile]);

  // Sync explore mode with page scroll lock, Lenis pause, Header visibility & Escape key
  useEffect(() => {
    const isExploring = mode === 'explore';
    onExploreChange?.(isExploring);
    setSmoothScrollPaused(isExploring);

    if (isExploring) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setMode('title');
        }
      };
      window.addEventListener('keydown', onKey);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', onKey);
        atriumState.moveX = 0;
        atriumState.moveZ = 0;
      };
    }

    return () => {
      setSmoothScrollPaused(false);
    };
  }, [mode, onExploreChange]);

  // Imperative throttled telemetry readout (updates DOM refs directly — zero per-frame state churn)
  useEffect(() => {
    atriumState.onTelemetry = (t) => {
      if (coordsRef.current) {
        const fx = `${t.x >= 0 ? '+' : ''}${t.x.toFixed(1)}`;
        const fz = `${t.z >= 0 ? '+' : ''}${t.z.toFixed(1)}`;
        coordsRef.current.textContent = `X ${fx}  Z ${fz}`;
      }
      if (headingRef.current) {
        headingRef.current.textContent = `HDG ${String(t.headingDeg).padStart(3, '0')}°`;
      }
      setNearStation((prev) => {
        const nextId = t.nearStation;
        if ((prev?.id ?? null) === nextId) return prev;
        return nextId ? ATRIUM_STATIONS.find((s) => s.id === nextId) ?? null : null;
      });
    };

    return () => {
      atriumState.onTelemetry = null;
    };
  }, []);

  const handleStart = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setMode('explore');
  }, []);

  const handleExitToTitle = useCallback(() => {
    setMode('title');
  }, []);

  const handleSkipToPortfolio = useCallback(() => {
    setMode('title');
    window.setTimeout(() => scrollToTarget('#statement'), 60);
  }, []);

  const setMove = (axis: 'x' | 'z', value: number) => {
    if (axis === 'x') atriumState.moveX = value;
    else atriumState.moveZ = value;
  };

  const exploring = mode === 'explore';
  const showTouchControls = exploring && enable3D && (isMobile || isCoarsePointer);

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="ASLAM HUSSAIN — Player 01 Opening Experience"
      className="relative flex min-h-[100svh] h-[100svh] flex-col justify-between overflow-hidden bg-[#08090B]"
    >
      {/* ── Full-bleed 3D Core Atrium Canvas / Instant SVG Fallback ── */}
      <div className="absolute inset-0 z-0">
        {enable3D ? (
          <Suspense fallback={<AtriumFallback animated={!reduced} exploring={exploring} />}>
            <AtriumScene
              mode={mode}
              compact={isMobile}
              active={inView || exploring}
              reducedMotion={reduced}
            />
          </Suspense>
        ) : (
          <AtriumFallback animated={!reduced} exploring={exploring} />
        )}
      </div>

      {/* Subtle directional vignette ONLY in Title mode so typography cuts sharply */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-700 ${
          exploring ? 'opacity-20' : 'opacity-100'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090B]/90 via-[#08090B]/48 to-[#08090B]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/90 via-transparent to-[#08090B]/50" />
      </div>

      {/* ── TITLE MODE: AAA Game Launch Opening Screen ── */}
      <AnimatePresence mode="wait">
        {!exploring ? (
          <m.div
            key="title-overlay"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: reduced ? 0.1 : 0.45, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 flex h-full flex-col justify-between pt-16"
          >
            {/* Top title rail metadata */}
            <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 pt-5 sm:px-8 lg:px-12 xl:px-16">
              <p className="font-mono text-[11px] tracking-[0.14em] text-ink-secondary uppercase flex items-center gap-2.5">
                <span className="inline-block h-2 w-2 bg-signal" aria-hidden="true" />
                <span>PLAYER 01</span>
                <span className="text-grid">/</span>
                <span className="text-ink-muted">CORE ATRIUM</span>
              </p>

              <p className="hidden sm:block font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
                {PROFILE.locationCompact}
                <span className="mx-2 text-grid">·</span>
                <span className="text-sage">INTERACTIVE PROTOTYPE</span>
              </p>
            </div>

            {/* Main Hero Title Block */}
            <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end pb-12 sm:justify-center sm:pb-0 px-5 sm:px-8 lg:px-12 xl:px-16">
              <div className="pointer-events-auto max-w-3xl">
                <p className="mb-3 font-mono text-xs tracking-[0.18em] text-sage uppercase">
                  SECTOR 01 — INITIALIZED
                </p>

                <h1 className="font-display text-[clamp(2.85rem,9.2vw,7.75rem)] font-bold leading-[0.88] tracking-[-0.04em] text-ink-primary uppercase">
                  {PROFILE.heroLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h1>

                <p className="mt-5 font-mono text-xs tracking-[0.12em] text-ink-secondary uppercase sm:mt-6 sm:text-sm">
                  Software Developer <span className="mx-2 text-signal">|</span> AI/ML Engineer
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10">
                  {/* Solid Signal Orange button uses #0B0C0E text for WCAG AA 6.28:1 contrast */}
                  <button
                    type="button"
                    onClick={handleStart}
                    className="group inline-flex min-h-[50px] items-center gap-3 bg-signal px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase transition-colors hover:bg-signal-hi cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current transition-transform group-hover:scale-110" />
                    <span>Start Experience</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSkipToPortfolio}
                    className="inline-flex min-h-[50px] items-center gap-2 border border-ink-primary/25 bg-void/65 px-6 py-3.5 font-mono text-xs tracking-[0.12em] text-ink-primary uppercase backdrop-blur-sm transition-colors hover:border-ink-primary hover:text-signal cursor-pointer"
                  >
                    <span>Skip to Portfolio</span>
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom restrained launch strip */}
            <div className="mx-auto w-full max-w-[1440px] px-5 pb-6 sm:px-8 sm:pb-8 lg:px-12 xl:px-16">
              <div className="flex flex-col gap-2 border-t border-grid/90 pt-4 font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase sm:flex-row sm:items-center sm:justify-between sm:text-[11px]">
                <span>
                  {enable3D
                    ? 'Desktop: WASD + Drag to look  ·  Mobile: Touch controls'
                    : reduced
                      ? 'Reduced motion active · Static architectural atrium'
                      : 'Architectural atrium preview · Interactive stations ready'}
                </span>
                <span className="text-ink-secondary">
                  Press <span className="text-signal">ESC</span> to return to title
                </span>
              </div>
            </div>
          </m.div>
        ) : (
          /* ── EXPLORE MODE: Minimal Fullscreen First-Person Atrium HUD ── */
          <m.div
            key="explore-hud"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.35, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 flex h-full flex-col justify-between p-4 sm:p-6 lg:p-8"
          >
            {/* Subtle center crosshair dot (purely spatial grounding, 3D only) */}
            {enable3D && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink-primary/45"
              />
            )}

            {/* Top minimalist bar */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleExitToTitle}
                className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 border border-grid bg-void/80 px-4 py-2 font-mono text-[11px] tracking-[0.12em] text-ink-primary uppercase backdrop-blur-sm transition-colors hover:border-signal hover:text-signal cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Return to Title</span>
              </button>

              <div className="flex items-center gap-2">
                {enable3D && (
                  <button
                    type="button"
                    onClick={() => {
                      atriumState.resetRequested = true;
                    }}
                    className="pointer-events-auto hidden sm:inline-flex min-h-[42px] items-center gap-2 border border-grid bg-void/80 px-3.5 py-2 font-mono text-[11px] tracking-[0.1em] text-ink-secondary uppercase backdrop-blur-sm transition-colors hover:border-ink-secondary hover:text-ink-primary cursor-pointer"
                    title="Reset position (R)"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Reset</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSkipToPortfolio}
                  className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 border border-grid bg-void/80 px-4 py-2 font-mono text-[11px] tracking-[0.12em] text-sage uppercase backdrop-blur-sm transition-colors hover:border-signal hover:text-signal cursor-pointer"
                >
                  <span>Portfolio</span>
                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Non-WebGL / Reduced-Motion Fallback Interactive Station Explorer */}
            {!enable3D && (
              <div className="pointer-events-auto mx-auto my-auto w-full max-w-2xl border border-grid bg-void/90 p-6 backdrop-blur-md sm:p-8">
                <p className="font-mono text-[10px] tracking-[0.14em] text-signal uppercase">
                  CORE ATRIUM — INTERACTIVE OVERVIEW
                </p>
                <div className="mt-4 flex flex-wrap gap-2 border-b border-grid pb-4">
                  {ATRIUM_STATIONS.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setFallbackStationIdx(idx)}
                      className={`min-h-[40px] border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                        fallbackStationIdx === idx
                          ? 'border-signal bg-signal text-void font-semibold'
                          : 'border-grid text-ink-secondary hover:border-ink-secondary'
                      }`}
                    >
                      {st.index} / {st.label}
                    </button>
                  ))}
                </div>
                {(() => {
                  const st = ATRIUM_STATIONS[fallbackStationIdx];
                  return (
                    <div className="mt-5 space-y-3">
                      <h2 className="font-display text-2xl font-semibold text-ink-primary">
                        {st.label}
                      </h2>
                      <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                        {st.detail}
                      </p>
                      <p className="font-mono text-[11px] text-sage uppercase">
                        {st.projects}
                      </p>
                      <button
                        type="button"
                        onClick={handleSkipToPortfolio}
                        className="mt-3 inline-flex min-h-[42px] items-center gap-2 border border-sage/60 px-4 py-2 font-mono text-[11px] tracking-[0.1em] text-sage hover:border-signal hover:text-signal uppercase cursor-pointer"
                      >
                        <span>Open Portfolio Section</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Bottom bar: Mobile Touch Pad (coarse/mobile) + Proximity Station Caption + Telemetry */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              {/* Mobile / Touch Minimal Directional Pad */}
              {showTouchControls ? (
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
                    className="flex h-12 w-12 items-center justify-center border border-grid bg-void/80 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
                  >
                    <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <div />
                  <button
                    type="button"
                    onPointerDown={() => setMove('x', -1)}
                    onPointerUp={() => setMove('x', 0)}
                    onPointerLeave={() => setMove('x', 0)}
                    onPointerCancel={() => setMove('x', 0)}
                    aria-label="Move left"
                    className="flex h-12 w-12 items-center justify-center border border-grid bg-void/80 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => setMove('z', -1)}
                    onPointerUp={() => setMove('z', 0)}
                    onPointerLeave={() => setMove('z', 0)}
                    onPointerCancel={() => setMove('z', 0)}
                    aria-label="Move backward"
                    className="flex h-12 w-12 items-center justify-center border border-grid bg-void/80 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
                  >
                    <ArrowDown className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => setMove('x', 1)}
                    onPointerUp={() => setMove('x', 0)}
                    onPointerLeave={() => setMove('x', 0)}
                    onPointerCancel={() => setMove('x', 0)}
                    aria-label="Move right"
                    className="flex h-12 w-12 items-center justify-center border border-grid bg-void/80 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
                  >
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              ) : (
                enable3D && (
                  <p className="hidden sm:block border border-grid/80 bg-void/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase backdrop-blur-sm">
                    <span className="text-ink-primary">WASD</span> Move
                    <span className="mx-2 text-grid">·</span>
                    <span className="text-ink-primary">Drag</span> Look
                    <span className="mx-2 text-grid">·</span>
                    <span className="text-ink-primary">ESC</span> Title
                  </p>
                )
              )}

              {/* Distance-gated diegetic station caption */}
              <AnimatePresence>
                {enable3D && nearStation && (
                  <m.div
                    key={nearStation.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                    className="pointer-events-auto max-w-md border border-grid border-l-2 border-l-signal bg-void/90 px-4 py-3.5 backdrop-blur-md"
                  >
                    <p className="font-mono text-[10px] tracking-[0.12em] text-signal uppercase">
                      STATION {nearStation.index} — {nearStation.label}
                    </p>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-ink-secondary">
                      {nearStation.detail}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] text-sage truncate">
                        {nearStation.projects}
                      </span>
                      <button
                        type="button"
                        onClick={handleSkipToPortfolio}
                        className="shrink-0 inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-ink-primary hover:text-signal uppercase cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>

              {/* Quiet coordinate readout (updated imperatively via ref, zero React re-renders) */}
              {enable3D && (
                <div className="self-end border border-grid/80 bg-void/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase font-tabular backdrop-blur-sm">
                  <span ref={coordsRef} className="text-ink-secondary">
                    X +0.0  Z +5.4
                  </span>
                  <span className="mx-2 text-grid">·</span>
                  <span ref={headingRef} className="text-sage">
                    HDG 000°
                  </span>
                </div>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
