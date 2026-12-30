interface ApertureFallbackProps {
  animated?: boolean;
}

/**
 * Instant, zero-WebGL architectural wireframe aperture shown before Three.js
 * hydrates, on low-power devices, with prefers-reduced-motion, or if WebGL fails.
 */
export function ApertureFallback({ animated = true }: ApertureFallbackProps) {
  return (
    <div className="relative flex h-full w-full items-center justify-center" aria-hidden="true">
      <svg
        viewBox="0 0 420 420"
        className="h-[min(86vw,440px)] w-[min(86vw,440px)] md:h-[min(46vw,500px)] md:w-[min(46vw,500px)]"
        fill="none"
      >
        {/* Outer precision crosshair ticks */}
        <line x1="210" y1="12" x2="210" y2="42" stroke="#3A3D43" strokeWidth="1" />
        <line x1="210" y1="378" x2="210" y2="408" stroke="#3A3D43" strokeWidth="1" />
        <line x1="12" y1="210" x2="42" y2="210" stroke="#3A3D43" strokeWidth="1" />
        <line x1="378" y1="210" x2="408" y2="210" stroke="#3A3D43" strokeWidth="1" />

        {/* Outer ring with 24 degree marks */}
        <g className={animated ? 'origin-[210px_210px] animate-slow-spin' : ''}>
          <circle cx="210" cy="210" r="168" stroke="#26292E" strokeWidth="1.25" />
          <circle cx="210" cy="210" r="158" stroke="#3A3D43" strokeWidth="0.75" strokeDasharray="3 11" />
        </g>

        {/* Middle elliptical gimbal */}
        <g className={animated ? 'origin-[210px_210px] animate-slow-spin-reverse' : ''}>
          <ellipse
            cx="210"
            cy="210"
            rx="128"
            ry="66"
            transform="rotate(-28 210 210)"
            stroke="#8FA395"
            strokeWidth="1"
            opacity="0.55"
          />
          <ellipse
            cx="210"
            cy="210"
            rx="128"
            ry="54"
            transform="rotate(34 210 210)"
            stroke="#C8C4BC"
            strokeWidth="1"
            opacity="0.35"
          />
        </g>

        {/* Single restrained Signal Orange datum arc */}
        <path
          d="M 210 100 A 110 110 0 0 1 312 169"
          stroke="#FF5A1F"
          strokeWidth="2.25"
          strokeLinecap="square"
        />

        {/* Inner faceted obsidian diamond core */}
        <polygon
          points="210,152 262,210 210,268 158,210"
          fill="#121417"
          stroke="#C8C4BC"
          strokeWidth="1.25"
        />
        <line x1="210" y1="152" x2="210" y2="268" stroke="#26292E" strokeWidth="1" />
        <line x1="158" y1="210" x2="262" y2="210" stroke="#26292E" strokeWidth="1" />
        <circle cx="210" cy="210" r="3" fill="#FF5A1F" />
      </svg>
    </div>
  );
}
