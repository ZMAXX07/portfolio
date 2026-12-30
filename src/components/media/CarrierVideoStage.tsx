import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { scrollState, type HoverTarget } from '../../lib/sceneState';
import { carrierAudio } from '../../lib/carrierAudio';

export interface VideoStationHotspot {
  id: string;
  code: string;
  label: string;
  shortLabel: string;
  href: string;
  /** Exact normalized [p, ux, uy] keyframes measured on bridge-scrub.mp4 (1280x720) */
  track: ReadonlyArray<[number, number, number]>;
  /** Suggested camera depth when diving into this station */
  focusProgress: number;
}

export const CABIN_HOTSPOTS: VideoStationHotspot[] = [
  {
    id: 'quarters',
    code: '02',
    label: 'DEVELOPER QUARTERS',
    shortLabel: 'PROFILE',
    href: '#about',
    track: [
      [0.0, 0.5, 0.605],
      [0.28, 0.502, 0.625],
      [0.54, 0.502, 0.648],
      [0.84, 0.503, 0.71],
      [1.0, 0.503, 0.755],
    ],
    focusProgress: 0.52,
  },
  {
    id: 'armory',
    code: '03',
    label: 'TECHNOLOGY ARMORY',
    shortLabel: 'LOADOUT',
    href: '#capabilities',
    track: [
      [0.0, 0.415, 0.625],
      [0.28, 0.365, 0.665],
      [0.54, 0.285, 0.745],
      [0.84, 0.14, 0.895],
      [1.0, 0.06, 0.98],
    ],
    focusProgress: 0.24,
  },
  {
    id: 'missions',
    code: '04',
    label: 'MISSION HANGAR',
    shortLabel: 'PROJECTS',
    href: '#work',
    track: [
      [0.0, 0.315, 0.675],
      [0.28, 0.145, 0.805],
      [0.54, 0.04, 0.96],
    ],
    focusProgress: 0.0,
  },
  {
    id: 'record',
    code: '05',
    label: 'SERVICE RECORD',
    shortLabel: 'CAREER LOG',
    href: '#experience',
    track: [
      [0.0, 0.595, 0.635],
      [0.28, 0.63, 0.675],
      [0.54, 0.69, 0.755],
      [0.84, 0.86, 0.9],
      [1.0, 0.94, 0.98],
    ],
    focusProgress: 0.28,
  },
  {
    id: 'comms',
    code: '06',
    label: 'COMMUNICATIONS DECK',
    shortLabel: 'COMMS',
    href: '#contact',
    track: [
      [0.0, 0.688, 0.675],
      [0.28, 0.865, 0.79],
      [0.54, 0.96, 0.95],
    ],
    focusProgress: 0.0,
  },
];

const VIDEO_FPS = 24;
const BRIDGE_FRAMES = 240;
const VIDEO_W = 1280;
const VIDEO_H = 720;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function getLiveScrollProgress(): number {
  if (typeof window === 'undefined') return 0;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScroll <= 0) return clamp01(scrollState.pageProgress);
  return clamp01(window.scrollY / maxScroll);
}

function sampleTrack(track: ReadonlyArray<[number, number, number]>, p: number): [number, number] {
  const t = clamp01(p);
  if (t <= track[0][0]) return [track[0][1], track[0][2]];
  for (let i = 0; i < track.length - 1; i += 1) {
    const [p0, x0, y0] = track[i];
    const [p1, x1, y1] = track[i + 1];
    if (t <= p1) {
      const u = (t - p0) / Math.max(1e-5, p1 - p0);
      return [lerp(x0, x1, u), lerp(y0, y1, u)];
    }
  }
  const last = track[track.length - 1];
  return [last[1], last[2]];
}

/** Projects normalized video coordinates (ux, uy) onto exact object-cover viewport pixels */
function projectCoverPixel(
  ux: number,
  uy: number,
  containerW: number,
  containerH: number
): [number, number] {
  const scale = Math.max(containerW / VIDEO_W, containerH / VIDEO_H);
  const renderW = VIDEO_W * scale;
  const renderH = VIDEO_H * scale;
  const offsetX = (containerW - renderW) / 2;
  const offsetY = (containerH - renderH) / 2;
  return [offsetX + ux * renderW, offsetY + uy * renderH];
}

export type ActiveVista = 'ship' | 'bridge';

interface CarrierVideoStageProps {
  mode: 'title' | 'explore';
  /** Which vista is focused when inside Explore Mode */
  exploreVista?: ActiveVista;
  compact?: boolean;
  reducedMotion?: boolean;
  /** Controlled target cabin depth (0..1) while in Explore Mode */
  exploreProgress?: number;
  /** When diving into a clicked console, zooms smoothly straight toward its [ux, uy] origin */
  diveTarget?: VideoStationHotspot | null;
  onExploreProgressChange?: (p: number) => void;
  onSelectStation?: (station: VideoStationHotspot) => void;
  onHoverTarget?: (target: HoverTarget | null) => void;
  onVistaChange?: (vista: ActiveVista) => void;
}

/**
 * Clean, zero-lag 2-Act cinema stage (Earth removed):
 * - Act 1 (Hero): USV-01 Spacecraft plays live on a seamless forward loop with roaring plasma engines!
 *   Auto-pauses once scrolled inside the bridge to save CPU/GPU.
 * - Act 2 (02 -> 06): Frame-exact scroll-scrubbed multi-level Command Bridge (GOP-4 zero-B-frame H.264).
 * - Explore Mode: 5 pixel-locked lower-deck consoles tracked with exact object-cover math + dive-in zoom.
 */
export function CarrierVideoStage({
  mode,
  exploreVista = 'bridge',
  compact = false,
  reducedMotion = false,
  exploreProgress = 0,
  diveTarget = null,
  onSelectStation,
  onHoverTarget,
  onVistaChange,
}: CarrierVideoStageProps) {
  const shipVideoRef = useRef<HTMLVideoElement>(null);
  const bridgeVideoRef = useRef<HTMLVideoElement>(null);

  const shipLayerRef = useRef<HTMLDivElement>(null);
  const shipZoomRef = useRef<HTMLDivElement>(null);
  const bridgeLayerRef = useRef<HTMLDivElement>(null);
  const bridgeZoomRef = useRef<HTMLDivElement>(null);
  const canopyFlashRef = useRef<HTMLDivElement>(null);
  const stageRootRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [shipReady, setShipReady] = useState(false);
  const [bridgeReady, setBridgeReady] = useState(false);
  const [shipError, setShipError] = useState(false);
  const [bridgeError, setBridgeError] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const smoothPageRef = useRef(0);
  const smoothBridgeRef = useRef(0);
  const smoothMixRef = useRef(0); // 0 = real-fire Ship idle loop, 1 = inside Command Bridge
  const activeVistaRef = useRef<ActiveVista>('ship');
  const shipPlayingRef = useRef(true);

  const lastBridgeFrameRef = useRef(-1);
  const bridgeQueueRef = useRef<number | null>(null);

  const targetExploreRef = useRef(exploreProgress);
  const modeRef = useRef(mode);
  const exploreVistaRef = useRef<ActiveVista>(exploreVista);

  const shipSrc = useMemo(
    () =>
      compact
        ? '/media/carrier/ship-idle-mobile.mp4?v=10'
        : '/media/carrier/ship-idle.mp4?v=10',
    [compact]
  );
  const bridgeSrc = useMemo(
    () =>
      compact
        ? '/media/carrier/bridge-scrub-mobile.mp4?v=3'
        : '/media/carrier/bridge-scrub.mp4?v=3',
    [compact]
  );

  useEffect(() => {
    targetExploreRef.current = exploreProgress;
  }, [exploreProgress]);

  useEffect(() => {
    modeRef.current = mode;
    if (mode !== 'explore') {
      setHoveredId(null);
    }
  }, [mode]);

  useEffect(() => {
    exploreVistaRef.current = exploreVista;
  }, [exploreVista]);

  // Prime bridge decode on first touch/pointer gesture (fixes iOS Safari lazy frame decode)
  useEffect(() => {
    if (reducedMotion) return;

    let primed = false;
    const prime = () => {
      if (primed) return;
      primed = true;
      const b = bridgeVideoRef.current;
      if (b) {
        const p = b.play();
        if (p && typeof p.then === 'function') {
          p.then(() => b.pause()).catch(() => {});
        }
      }
      const s = shipVideoRef.current;
      if (s && shipPlayingRef.current) {
        s.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', prime, { once: true, passive: true });
    window.addEventListener('touchstart', prime, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', prime);
      window.removeEventListener('touchstart', prime);
    };
  }, [reducedMotion, shipSrc, bridgeSrc]);

  // Single lightweight RAF loop: live ship engine loop + scroll-scrubbed bridge + pixel-locked pins
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const seekBridgeFrame = (normalized: number) => {
      const video = bridgeVideoRef.current;
      if (!video || video.readyState < 2 || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }
      const frameIdx = Math.max(0, Math.min(BRIDGE_FRAMES - 1, Math.round(normalized * (BRIDGE_FRAMES - 1))));
      if (frameIdx === lastBridgeFrameRef.current) return;

      const nextTime = Math.min(video.duration - 0.04, frameIdx / VIDEO_FPS + 0.001);
      if (video.seeking) {
        bridgeQueueRef.current = nextTime;
        lastBridgeFrameRef.current = frameIdx;
        return;
      }
      try {
        lastBridgeFrameRef.current = frameIdx;
        video.currentTime = nextTime;
      } catch {
        // Ignore transient seek state during rapid src swap
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const isExplore = modeRef.current === 'explore';
      const rawScroll = isExplore ? smoothPageRef.current : getLiveScrollProgress();
      smoothPageRef.current = lerp(smoothPageRef.current, rawScroll, 1 - Math.exp(-dt * 11.0));
      const p = smoothPageRef.current;

      // Cross-dissolve directly from roaring USV-01 ship into Command Bridge (0.09 -> 0.19)
      const targetMix = isExplore
        ? exploreVistaRef.current === 'ship'
          ? 0
          : 1
        : smoothstep(0.09, 0.19, p);
      smoothMixRef.current = lerp(smoothMixRef.current, targetMix, 1 - Math.exp(-dt * 8.0));

      const nextVista: ActiveVista = smoothMixRef.current >= 0.5 ? 'bridge' : 'ship';
      if (nextVista !== activeVistaRef.current) {
        activeVistaRef.current = nextVista;
        onVistaChange?.(nextVista);
      }

      const shipOp = clamp01(1 - smoothMixRef.current);
      const bridgeOp = clamp01(smoothMixRef.current);

      // Auto-pause ship loop once inside Command Bridge to save CPU/GPU
      const shouldPlayShip = !shipError && shipOp > 0.02;
      if (shouldPlayShip !== shipPlayingRef.current) {
        shipPlayingRef.current = shouldPlayShip;
        const sv = shipVideoRef.current;
        if (sv) {
          if (shouldPlayShip) sv.play().catch(() => {});
          else sv.pause();
        }
      }

      if (shipLayerRef.current) shipLayerRef.current.style.opacity = shipOp.toFixed(3);
      if (bridgeLayerRef.current) bridgeLayerRef.current.style.opacity = bridgeOp.toFixed(3);

      const rootEl = stageRootRef.current;

      // Fly straight THROUGH the glowing upper command bridge glass window (0.185, 0.70)!
      // On desktop uses exact object-cover projection; on mobile uses the 16:9 ship wrapper origin.
      if (shipZoomRef.current && rootEl) {
        if (isExplore) {
          shipZoomRef.current.style.transformOrigin = '50% 50%';
          shipZoomRef.current.style.transform = 'scale(1)';
          shipZoomRef.current.style.filter = 'none';
        } else {
          const t = clamp01(p / 0.19);
          const accel = Math.pow(t, 1.85);
          const s = 1 + accel * 4.8;
          const blurPx = smoothstep(0.55, 1.0, t) * 3.8;
          if (compact) {
            shipZoomRef.current.style.transformOrigin = '18.5% 31.8%';
          } else {
            const [wx, wy] = projectCoverPixel(0.185, 0.7, rootEl.clientWidth, rootEl.clientHeight);
            shipZoomRef.current.style.transformOrigin = `${wx.toFixed(1)}px ${wy.toFixed(1)}px`;
          }
          shipZoomRef.current.style.transform = `scale(${s.toFixed(4)})`;
          shipZoomRef.current.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        }
      }

      // Matching interior momentum: Command Bridge settles inward (1.16 -> 1.00) as you pass through the glass!
      if (bridgeZoomRef.current) {
        const settle = isExplore ? 1 : smoothstep(0.09, 0.24, p);
        const bs = 1 + (1 - settle) * 0.16;
        bridgeZoomRef.current.style.transform = `scale(${bs.toFixed(4)})`;
      }

      // Subtle canopy glass reflection flare peaking as you cross into the lit interior (p ~ 0.145)
      if (canopyFlashRef.current) {
        const flashIn = smoothstep(0.09, 0.145, p);
        const flashOut = 1 - smoothstep(0.145, 0.21, p);
        const flashOp = isExplore ? 0 : flashIn * flashOut * 0.34;
        canopyFlashRef.current.style.opacity = flashOp.toFixed(3);
      }

      // Bridge scroll-scrubbing (frame-exact, GOP-4 zero B-frames)
      const bridgeTarget = isExplore
        ? clamp01(targetExploreRef.current)
        : clamp01((p - 0.14) / 0.86);
      smoothBridgeRef.current = lerp(
        smoothBridgeRef.current,
        bridgeTarget,
        1 - Math.exp(-dt * (isExplore ? 9.5 : 10.5))
      );

      if (!bridgeError && bridgeOp > 0.01) {
        seekBridgeFrame(smoothBridgeRef.current);
      }

      if (progressBarRef.current) {
        const barP = isExplore ? smoothBridgeRef.current : p;
        progressBarRef.current.style.transform = `scaleX(${barP.toFixed(4)})`;
      }

      // Pixel-locked object-cover projection for the 5 lower-deck console badges
      if (isExplore && exploreVistaRef.current === 'bridge' && rootEl) {
        const cw = rootEl.clientWidth;
        const ch = rootEl.clientHeight;
        for (let i = 0; i < CABIN_HOTSPOTS.length; i += 1) {
          const btn = pinRefs.current[i];
          if (!btn) continue;
          const [ux, uy] = sampleTrack(CABIN_HOTSPOTS[i].track, smoothBridgeRef.current);
          const [px, py] = projectCoverPixel(ux, uy, cw, ch);
          const edgeFade = Math.min(
            smoothstep(0.03, 0.1, px / Math.max(1, cw)),
            smoothstep(0.03, 0.1, 1 - px / Math.max(1, cw)),
            smoothstep(0.04, 0.12, 1 - py / Math.max(1, ch))
          );
          btn.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
          btn.style.opacity = edgeFade.toFixed(3);
          btn.style.pointerEvents = edgeFade > 0.15 ? 'auto' : 'none';
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [compact, reducedMotion, shipError, bridgeError, onVistaChange]);

  const flushBridgeSeek = () => {
    const video = bridgeVideoRef.current;
    if (!video || bridgeQueueRef.current === null) return;
    const queued = bridgeQueueRef.current;
    bridgeQueueRef.current = null;
    if (Math.abs(video.currentTime - queued) > 0.01) {
      try {
        video.currentTime = queued;
      } catch {
        // Ignore transient decoder state
      }
    }
  };

  const showBridgePins = mode === 'explore' && exploreVista === 'bridge' && !diveTarget;
  const diveAnchor = diveTarget ? sampleTrack(diveTarget.track, exploreProgress) : [0.5, 0.6];
  const diveStyle: React.CSSProperties = diveTarget
    ? {
        transformOrigin: `${(diveAnchor[0] * 100).toFixed(1)}% ${(diveAnchor[1] * 100).toFixed(1)}%`,
        transform: 'scale(1.42)',
        transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
      }
    : {
        transformOrigin: '50% 50%',
        transform: 'scale(1)',
        transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
      };

  return (
    <div ref={stageRootRef} className="relative h-full w-full overflow-hidden bg-[#0F1923]">
      {/* ── ACT 2: Inside Command Bridge (emerges with matching forward momentum from the canopy!) ── */}
      <div
        ref={bridgeLayerRef}
        className="absolute inset-0 will-change-[opacity]"
        style={{ opacity: reducedMotion ? (mode === 'explore' && exploreVista === 'bridge' ? 1 : 0) : 0 }}
      >
        <div ref={bridgeZoomRef} className="absolute inset-0 will-change-transform">
          <div className="absolute inset-0 will-change-transform" style={diveStyle}>
            <img
              src="/media/carrier/bridge-poster.webp?v=3"
              alt="USV-01 Command Carrier multi-level spacecraft bridge overlooking a ringed planet"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                bridgeReady && !reducedMotion && !bridgeError ? 'opacity-0' : 'opacity-100'
              }`}
            />
            {!reducedMotion && !bridgeError && (
              <video
                ref={bridgeVideoRef}
                key={bridgeSrc}
                src={bridgeSrc}
                poster="/media/carrier/bridge-poster.webp?v=3"
                muted
                playsInline
                preload="auto"
                disableRemotePlayback
                aria-hidden="true"
                onLoadedData={() => {
                  const v = bridgeVideoRef.current;
                  if (v && Number.isFinite(v.duration)) {
                    try {
                      v.currentTime = Math.max(0.001, smoothBridgeRef.current * (v.duration - 0.04));
                    } catch {
                      // Ignore initial seek race
                    }
                  }
                  setBridgeReady(true);
                }}
                onCanPlay={() => setBridgeReady(true)}
                onSeeked={flushBridgeSeek}
                onError={() => setBridgeError(true)}
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                  bridgeReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        </div>
      </div>

      {/* ── ACT 1: Stationary USV-01 Spacecraft — Full Uncropped Frame on Mobile & Desktop ── */}
      <div
        ref={shipLayerRef}
        className="absolute inset-0 bg-[#050A12] will-change-[opacity]"
        style={{
          opacity: reducedMotion ? (mode === 'explore' && exploreVista === 'bridge' ? 0 : 1) : 1,
        }}
      >
        {/* Subtle blurred ambient space backdrop on portrait mobile so zero harsh letterboxing bars appear */}
        {compact && (
          <img
            src="/media/carrier/ship-poster.webp?v=10"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
          />
        )}

        <div
          ref={shipZoomRef}
          className="absolute inset-0 will-change-transform"
          style={{ transformOrigin: '20% 72%' }}
        >
          {compact ? (
            /* Portrait mobile: keep full 16:9 spaceship completely uncropped using its real firing video! */
            <div className="absolute inset-x-0 top-[14%] flex items-center justify-center px-1">
              <div
                className="relative aspect-[16/9] w-full overflow-hidden"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
                }}
              >
                <img
                  src="/media/carrier/ship-poster.webp?v=10"
                  alt="USV-01 Command Carrier twin-deck spacecraft approaching with live firing engines"
                  decoding="async"
                  fetchPriority="high"
                  className={`absolute inset-0 h-full w-full select-none object-cover object-center transition-opacity duration-300 ${
                    shipReady && !reducedMotion && !shipError ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                {!reducedMotion && !shipError && (
                  <video
                    ref={shipVideoRef}
                    key={shipSrc}
                    src={shipSrc}
                    poster="/media/carrier/ship-poster.webp?v=10"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    disableRemotePlayback
                    aria-hidden="true"
                    onLoadedData={() => {
                      setShipReady(true);
                      shipVideoRef.current?.play().catch(() => {});
                    }}
                    onCanPlay={() => setShipReady(true)}
                    onError={() => setShipError(true)}
                    className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                      shipReady ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                )}
              </div>
            </div>
          ) : (
            /* Desktop / widescreen tablet: full-bleed real firing video */
            <>
              <img
                src="/media/carrier/ship-poster.webp?v=10"
                alt="USV-01 Command Carrier twin-deck spacecraft approaching with live firing engines"
                decoding="async"
                fetchPriority="high"
                className={`absolute inset-0 h-full w-full select-none object-cover object-center transition-opacity duration-300 ${
                  shipReady && !reducedMotion && !shipError ? 'opacity-0' : 'opacity-100'
                }`}
              />
              {!reducedMotion && !shipError && (
                <video
                  ref={shipVideoRef}
                  key={shipSrc}
                  src={shipSrc}
                  poster="/media/carrier/ship-poster.webp?v=10"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  disableRemotePlayback
                  aria-hidden="true"
                  onLoadedData={() => {
                    setShipReady(true);
                    shipVideoRef.current?.play().catch(() => {});
                  }}
                  onCanPlay={() => setShipReady(true)}
                  onError={() => setShipError(true)}
                  className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                    shipReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Subtle panoramic canopy light flare as you fly straight through the glass bridge window */}
      <div
        ref={canopyFlashRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] mix-blend-screen"
        style={{
          opacity: 0,
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(235,248,255,0.95) 0%, rgba(126,200,217,0.55) 42%, rgba(15,25,35,0) 80%)',
        }}
      />

      {/* Subtle edge framing vignette preserving full center clarity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(15,25,35,0.42) 100%)',
        }}
      />

      {/* Explore Mode: 5 Crisp Pixel-Locked Lower-Deck Console Badges */}
      {showBridgePins && (
        <div
          className="pointer-events-none absolute inset-0 z-10"
          aria-label="Interactive command bridge stations"
        >
          <div className="hidden md:block">
            {CABIN_HOTSPOTS.map((station, idx) => {
              const isHovered = hoveredId === station.id;
              return (
                <button
                  key={station.id}
                  ref={(el) => {
                    pinRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredId(station.id);
                    onHoverTarget?.({
                      code: station.code,
                      label: station.label,
                      href: station.href,
                    });
                  }}
                  onMouseLeave={() => {
                    setHoveredId((prev) => (prev === station.id ? null : prev));
                    onHoverTarget?.(null);
                  }}
                  onFocus={() => {
                    setHoveredId(station.id);
                    onHoverTarget?.({
                      code: station.code,
                      label: station.label,
                      href: station.href,
                    });
                  }}
                  onBlur={() => {
                    setHoveredId((prev) => (prev === station.id ? null : prev));
                    onHoverTarget?.(null);
                  }}
                  onClick={() => {
                    carrierAudio.playConfirm();
                    onSelectStation?.(station);
                  }}
                  style={{ left: 0, top: 0, transform: 'translate3d(-9999px,-9999px,0)' }}
                  className="pointer-events-auto group absolute flex flex-col items-center gap-1 will-change-transform focus:outline-none cursor-pointer"
                >
                  <span
                    className={`clip-cut-sm inline-flex items-center gap-1.5 whitespace-nowrap border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors duration-150 ${
                      isHovered
                        ? 'border-signal bg-signal text-void font-semibold'
                        : 'border-sage/85 bg-[#0F1923]/94 text-ink-primary group-hover:border-signal'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 ${
                        isHovered ? 'bg-void' : 'bg-signal'
                      }`}
                    />
                    <span className={isHovered ? 'text-void' : 'text-signal'}>{station.code}</span>
                    <span>{station.shortLabel}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-4 w-[1px] transition-colors ${
                      isHovered ? 'bg-signal' : 'bg-sage/85'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 border transition-colors ${
                      isHovered
                        ? 'border-signal bg-signal'
                        : 'border-sage bg-[#0F1923]/90 group-hover:border-signal'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex h-full items-center justify-center px-4 md:hidden">
            <div className="pointer-events-auto flex max-w-sm flex-wrap items-center justify-center gap-2">
              {CABIN_HOTSPOTS.map((station) => (
                <button
                  key={`mob-${station.id}`}
                  type="button"
                  onClick={() => {
                    carrierAudio.playConfirm();
                    onSelectStation?.(station);
                  }}
                  className="clip-cut-sm inline-flex min-h-[44px] items-center gap-2 border border-sage/80 bg-[#0F1923]/94 px-3.5 py-2 font-mono text-[10px] tracking-[0.13em] text-ink-primary uppercase active:border-signal active:bg-signal active:text-void"
                >
                  <span className="text-signal">{station.code}</span>
                  <span>{station.shortLabel}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtle bottom progress indicator hairline synced to active vista / scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-grid/35"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-signal/85"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  );
}

export default CarrierVideoStage;
