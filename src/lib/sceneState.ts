/**
 * Shared mutable animation stores so scroll-linked 3D, progress bars,
 * and first-person atrium exploration never trigger React re-renders per frame.
 */
export const scrollState = {
  /** Normalized 0 → 1 progress across the Hero viewport */
  heroProgress: 0,
  /** Normalized 0 → 1 progress across the entire document */
  pageProgress: 0,
  /** Pointer position normalized -1 → 1 */
  pointerX: 0,
  pointerY: 0,
};

export interface AtriumTelemetry {
  x: number;
  y: number;
  z: number;
  headingDeg: number;
  /** ID of station currently in inspection range, or null */
  nearStation: 'systems' | 'ai' | 'archive' | null;
}

export const atriumState = {
  /** Virtual mobile D-pad input (-1 to 1) */
  moveX: 0,
  moveZ: 0,
  /** Live player pose updated inside useFrame */
  x: 0,
  z: 5.2,
  yaw: 0,
  pitch: 0,
  nearStation: null as 'systems' | 'ai' | 'archive' | null,
  resetRequested: false,
  /** Optional imperative listener called at throttled cadence for DOM readout */
  onTelemetry: null as ((t: AtriumTelemetry) => void) | null,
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
