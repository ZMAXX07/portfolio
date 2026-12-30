import type { CarrierLocationId } from '../data/carrier';

/**
 * Shared mutable animation stores so scroll progress, pointer parallax, and
 * Command Carrier exploration never trigger React re-renders per frame.
 */
export const scrollState = {
  heroProgress: 0,
  pageProgress: 0,
  pointerX: 0,
  pointerY: 0,
};

export interface HoverTarget {
  label: string;
  code: string;
  href: string; // '#section' or '/work/:slug'
}

export interface CarrierTelemetry {
  x: number;
  z: number;
  headingDeg: number;
  nearLocation: CarrierLocationId | null;
}

export const carrierState = {
  moveX: 0,
  moveZ: 0,
  x: 0,
  z: 3.8,
  yaw: 0,
  pitch: 0.04,
  nearLocation: null as CarrierLocationId | null,
  focusLocation: null as CarrierLocationId | null,
  resetRequested: false,
  /** Guard so dragging to look around never triggers an accidental 3D click redirect */
  isDragging: false,
  onTelemetry: null as ((t: CarrierTelemetry) => void) | null,
};

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'default' }) ||
      canvas.getContext('webgl', { powerPreference: 'default' });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function getDeviceTier(): 'high' | 'low' {
  if (typeof window === 'undefined') return 'low';
  const cores = navigator.hardwareConcurrency ?? 4;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = nav.deviceMemory ?? 4;
  if (cores <= 2 || mem <= 2) return 'low';
  return 'high';
}
