import type { CarrierLocationId } from '../data/carrier';

/**
 * Typed Browser <-> Unreal Engine 5 (CommandCarrier) Integration Contract.
 *
 * Delivery hierarchy:
 * 1. Primary always-on layer: React 19 + Vercel (all content, SEO, routing, case studies).
 * 2. Default UE5 visual layer: Pre-rendered MRQ media (/media/carrier/*) when exported & enabled.
 * 3. Optional interactive layer: UE5 Pixel Streaming 2 endpoint via VITE_PIXEL_STREAM_URL.
 * 4. Seamless fallback: Existing Three.js Command Bridge or static SVG bridge fallback.
 */

export type UnrealStreamStatus =
  | 'idle'
  | 'checking'
  | 'connecting'
  | 'live'
  | 'offline'
  | 'error';

export type UnrealSectorId = Exclude<CarrierLocationId, 'bridge'> | 'bridge';

/** Outgoing commands sent from React to Unreal Engine 5 (GI_PortfolioBridge) */
export type UnrealOutgoingEvent =
  | { type: 'focusSector'; sector: UnrealSectorId }
  | { type: 'setMode'; mode: 'stationClick' | 'freeWalk' }
  | { type: 'quality'; tier: 'balanced' | 'low' };

/** Incoming events received from Unreal Engine 5 (BP_StationTerminal / GI_PortfolioBridge) */
export type UnrealIncomingEvent =
  | { type: 'navigate'; target: string }
  | { type: 'hoverStation'; code: string; label: string }
  | { type: 'ready'; level: string };

export type UnrealShotId = 'approach' | 'bridge';

export const UE_MEDIA_PATHS = {
  approach: {
    poster: '/media/carrier/01-approach-poster.webp',
    videoDesktop: '/media/carrier/01-approach-1080.mp4',
    videoMobile: '/media/carrier/01-approach-720.mp4',
  },
  bridge: {
    poster: '/media/carrier/02-bridge-poster.webp',
    videoDesktop: '/media/carrier/02-bridge-1080.mp4',
    videoMobile: '/media/carrier/02-bridge-720.mp4',
  },
} as const;

export function isUnrealMediaEnabled(): boolean {
  return import.meta.env.VITE_UE_MEDIA_ENABLED === 'true';
}

export function getPixelStreamUrl(): string | null {
  const raw = import.meta.env.VITE_PIXEL_STREAM_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getPixelStreamOrigin(streamUrl: string): string | null {
  try {
    return new URL(streamUrl).origin;
  } catch {
    return null;
  }
}

/** Validates untrusted JSON messages from Pixel Streaming iframe / DataChannel */
export function parseUnrealIncomingEvent(payload: unknown): UnrealIncomingEvent | null {
  let obj: unknown = payload;
  if (typeof payload === 'string') {
    try {
      obj = JSON.parse(payload);
    } catch {
      return null;
    }
  }
  if (!obj || typeof obj !== 'object') return null;

  const rec = obj as Record<string, unknown>;
  if (rec.type === 'navigate' && typeof rec.target === 'string') {
    const t = rec.target.trim();
    if (t.startsWith('#') || t.startsWith('/work/')) {
      return { type: 'navigate', target: t };
    }
    return null;
  }

  if (
    rec.type === 'hoverStation' &&
    typeof rec.code === 'string' &&
    typeof rec.label === 'string'
  ) {
    return {
      type: 'hoverStation',
      code: rec.code.slice(0, 24),
      label: rec.label.slice(0, 64),
    };
  }

  if (rec.type === 'ready' && typeof rec.level === 'string') {
    return { type: 'ready', level: rec.level.slice(0, 48) };
  }

  return null;
}

/** Lightweight reachability probe before mounting a Pixel Streaming session */
export async function probePixelStreamAvailability(
  streamUrl: string,
  timeoutMs = 2500
): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(streamUrl, {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Returns true when visitor prefers reduced data usage (mobile/metered connections) */
export function prefersDataSaver(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}
