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

  useEffect(() => {
    if (reduced || !supportsWebGL()) return;
    if (getDeviceTier() === 'low' && isMobile) return;

    const id = window.requestAnimationFrame(() => {
      setEnable3D(true);
    });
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
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMode('title');
      };
      window.addEventListener('keydown', onKey);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', onKey);
        atriumState.moveX = 0;
        atriumState.moveZ = 0;
      };
    }

    return () => setSmoothScrollPaused(false);
  }, [mode, onExploreChange]);

  useEffect(() => {
    atriumState.onTelemetry = (t) => {
      if (coordsRef.current) {
        coordsRef.current.textContent = `X ${t.x >= 0 ? '+' : ''}${t.x.toFixed(1)}  Z ${t.z >= 0 ? '+' : ''}${t.z.toFixed(1)}`;
      }
      if (headingRef.current) {
        headingRef.current.textContent = `HDG ${String(t.headingDeg).padStart(3, '0')}°`;
      }
      setNearStation((prev) => {
        if ((prev?.id ?? null) === t.nearStation) return prev;
        return t.nearStation ? ATRIUM_STATIONS.find((s) => s.id === t.nearStation) ?? null : null;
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

  const enterSector = useCallback((selector: string) => {
    setMode('title');
    window.setTimeout(() => scrollToTarget(selector), 80);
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
      aria-label="ASLAM HUSSAIN — Player 01 Command Hangar"
      className="relative flex min-h-[100svh] h-[100svh] flex-col justify-between overflow-hidden bg-void"
    >
      {/* Full-bleed 3D Command Hangar / Instant SVG Fallback */}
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

      {/* Cool gunmetal bottom gradient so condensed AAA title floats heroically */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-700 ${
          exploring ? 'opacity-20' : 'opacity-100'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318] via-[#0E1318]/42 to-[#0E1318]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1318]/65 via-transparent to-[#0E1318]/45" />
      </div>

      <AnimatePresence mode="wait">
        {!exploring ? (
          /* ── TITLE SCREEN: Monumental Lower-Anchored AAA Game Cover Composition ── */
          <m.div
            key="title-overlay"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: reduced ? 0.1 : 0.4, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 flex h-full flex-col justify-end px-5 pb-20 sm:px-10 sm:pb-24 lg:px-16"
          >
            {/* Subtle centered horizontal crosshair framing above bottom title */}
            <div className="mx-auto w-full max-w-[1440px]">
              <div className="pointer-events-auto flex flex-col gap-6 border-t border-grid/80 pt-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
                {/* Left: Monumental Condensed Title */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.18em] uppercase">
                    <span className="inline-flex items-center gap-2 bg-signal px-2.5 py-0.5 font-semibold text-void">
                      {PROFILE.callsign}
                    </span>
                    <span className="text-ink-primary">COMMAND HANGAR</span>
                    <span className="hidden sm:inline text-grid">//</span>
                    <span className="hidden sm:inline text-sage">{PROFILE.locationCompact}</span>
                  </div>

                  <h1 className="font-display text-[clamp(3.6rem,11.5vw,9.5rem)] font-extrabold leading-[0.84] tracking-[0.01em] text-ink-primary uppercase">
                    {PROFILE.shortName}
                  </h1>

                  <p className="font-mono text-xs tracking-[0.14em] text-ink-secondary uppercase sm:text-sm">
                    Software Developer <span className="mx-2 text-signal">//</span> AI/ML Engineer
                    <span className="hidden md:inline mx-2 text-grid">//</span>
                    <span className="hidden md:inline text-sage">Generative AI &amp; Gaming</span>
                  </p>
                </div>

                {/* Right: Primary Launch Controls */}
                <div className="flex flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-end shrink-0">
                  <button
                    type="button"
                    onClick={handleStart}
                    className="clip-cut group inline-flex min-h-[52px] items-center justify-center gap-3 bg-signal px-8 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-void uppercase transition-colors hover:bg-signal-hi cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current transition-transform group-hover:scale-110" />
                    <span>Start Experience</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => enterSector('#about')}
                    className="clip-cut-sm inline-flex min-h-[46px] items-center justify-center gap-2 border border-ink-primary/30 bg-void/75 px-6 py-2.5 font-mono text-[11px] tracking-[0.14em] text-ink-primary uppercase backdrop-blur-sm transition-colors hover:border-signal hover:text-signal cursor-pointer"
                  >
                    <span>Jump to Profile</span>
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </div>
          </m.div>
        ) : (
          /* ── EXPLORE MODE: Fullscreen Interactive Headquarters HUD ── */
          <m.div
            key="explore-hud"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.3, ease: EASE_EDITORIAL }}
            className="pointer-events-none relative z-20 flex h-full flex-col justify-between p-4 sm:p-6 lg:p-8"
          >
            {enable3D && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 border border-ink-primary/50"
              />
            )}

            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMode('title')}
                className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 border border-grid bg-void/88 px-4 py-2 font-mono text-[11px] tracking-[0.12em] text-ink-primary uppercase backdrop-blur-sm hover:border-signal hover:text-signal cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Exit to Title</span>
              </button>

              <div className="hidden lg:flex items-center gap-2.5 border border-grid bg-void/85 px-4 py-2 font-mono text-[10px] tracking-[0.14em] uppercase backdrop-blur-sm">
                <span className="h-1.5 w-1.5 bg-signal" aria-hidden="true" />
                <span className="text-ink-muted">SECTOR:</span>
                <span className="text-ink-primary">
                  {nearStation ? `${nearStation.code} / ${nearStation.label}` : 'SEC-00 / HANGAR ATRIUM'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {enable3D && (
                  <button
                    type="button"
                    onClick={() => {
                      atriumState.resetRequested = true;
                    }}
                    className="pointer-events-auto hidden sm:inline-flex min-h-[42px] items-center gap-2 border border-grid bg-void/88 px-3.5 py-2 font-mono text-[11px] tracking-[0.1em] text-ink-secondary uppercase backdrop-blur-sm hover:border-ink-primary hover:text-ink-primary cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Reset</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => enterSector('#work')}
                  className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 bg-signal px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-void uppercase hover:bg-signal-hi cursor-pointer"
                >
                  <span>Missions</span>
                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Non-WebGL / Reduced-Motion Fallback 5-Sector Directory */}
            {!enable3D && (
              <div className="pointer-events-auto mx-auto my-auto w-full max-w-2xl border border-grid bg-surface/95 p-6 backdrop-blur-md sm:p-8">
                <p className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
                  HANGAR ATRIUM // SELECT SECTOR
                </p>
                <div className="mt-4 flex flex-wrap gap-2 border-b border-grid pb-4">
                  {ATRIUM_STATIONS.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setFallbackStationIdx(idx)}
                      className={`min-h-[40px] border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                        fallbackStationIdx === idx
                          ? 'border-signal bg-signal text-void font-semibold'
                          : 'border-grid text-ink-secondary hover:border-ink-primary'
                      }`}
                    >
                      {st.index} {st.label}
                    </button>
                  ))}
                </div>
                {(() => {
                  const st = ATRIUM_STATIONS[fallbackStationIdx];
                  return (
                    <div className="mt-5 space-y-3">
                      <p className="font-mono text-[10px] tracking-[0.12em] text-sage uppercase">
                        {st.code} // READY
                      </p>
                      <h2 className="font-display text-3xl font-bold uppercase text-ink-primary">
                        {st.label}
                      </h2>
                      <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                        {st.detail}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">{st.preview}</p>
                      <button
                        type="button"
                        onClick={() => enterSector(st.targetSection)}
                        className="clip-cut-sm mt-3 inline-flex min-h-[44px] items-center gap-2 bg-signal px-5 py-2.5 font-mono text-xs font-semibold tracking-[0.12em] text-void hover:bg-signal-hi uppercase cursor-pointer"
                      >
                        <span>Enter Sector</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Bottom Exploration Bar */}
            <div className="flex flex-col gap-3">
              <AnimatePresence>
                {enable3D && nearStation && (
                  <m.div
                    key={nearStation.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                    className="pointer-events-auto mx-auto w-full max-w-lg border border-grid border-l-4 border-l-signal bg-void/94 px-5 py-4 backdrop-blur-md"
                  >
                    <p className="font-mono text-[10px] tracking-[0.14em] text-signal uppercase">
                      {nearStation.code} // {nearStation.label}
                    </p>
                    <p className="mt-1.5 font-sans text-xs leading-relaxed text-ink-secondary">
                      {nearStation.detail}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-4 border-t border-grid pt-3">
                      <span className="font-mono text-[10px] text-sage truncate">
                        {nearStation.preview}
                      </span>
                      <button
                        type="button"
                        onClick={() => enterSector(nearStation.targetSection)}
                        className="clip-cut-sm shrink-0 inline-flex items-center gap-1.5 bg-signal px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.1em] text-void hover:bg-signal-hi uppercase cursor-pointer"
                      >
                        <span>Enter</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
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
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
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
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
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
                      className="flex h-12 w-12 items-center justify-center border border-grid bg-void/88 text-ink-primary active:border-signal active:bg-signal active:text-void backdrop-blur-sm"
                    >
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                ) : (
                  enable3D && (
                    <div className="pointer-events-auto hidden md:flex items-center gap-1 border border-grid bg-void/88 p-1 backdrop-blur-sm">
                      {ATRIUM_STATIONS.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => enterSector(st.targetSection)}
                          className={`px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                            nearStation?.id === st.id
                              ? 'bg-signal text-void font-semibold'
                              : 'text-ink-secondary hover:bg-surface hover:text-ink-primary'
                          }`}
                        >
                          {st.index} {st.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  )
                )}

                {enable3D && (
                  <div className="self-end border border-grid bg-void/88 px-3.5 py-2 font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase font-tabular backdrop-blur-sm">
                    <span ref={coordsRef} className="text-ink-primary">
                      X +0.0  Z +5.4
                    </span>
                    <span className="mx-2 text-grid">|</span>
                    <span ref={headingRef} className="text-sage">
                      HDG 000°
                    </span>
                  </div>
                )}
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
