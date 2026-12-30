interface BlenderCarrierFallbackProps {
  mode?: 'title' | 'explore';
}

/**
 * Real Blender 5.0.0 pre-rendered WebP fallback for reduced-motion,
 * low-tier devices, or WebGL context loss.
 * Uses actual exported renders of L_01_Approach.blend & L_02_Bridge.blend
 * (loc01-approach.webp = 27.1 KB, loc02-bridge.webp = 69.8 KB).
 */
export function BlenderCarrierFallback({ mode = 'title' }: BlenderCarrierFallbackProps) {
  const src =
    mode === 'explore'
      ? '/images/carrier/loc02-bridge.webp'
      : '/images/carrier/loc01-approach.webp';
  const alt =
    mode === 'explore'
      ? 'USV-01 Command Carrier bridge interior rendered in Blender 5.0'
      : 'USV-01 Command Carrier exterior approaching orbit rendered in Blender 5.0';

  return (
    <div className="relative h-full w-full overflow-hidden bg-void">
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover object-center"
        decoding="async"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101315]/75 via-transparent to-[#101315]/35"
      />
    </div>
  );
}
