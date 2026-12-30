interface AtriumFallbackProps {
  animated?: boolean;
  exploring?: boolean;
}

/**
 * Instant architectural chamber vista rendered via crisp inline SVG/CSS.
 * Displays immediately before Three.js hydrates, on low-power devices,
 * with prefers-reduced-motion, or when WebGL is unavailable/lost.
 */
export function AtriumFallback({ animated = true, exploring = false }: AtriumFallbackProps) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#08090B]"
      aria-hidden="true"
    >
      {/* Subtle architectural perspective chamber backdrop */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className={`h-full w-full transition-transform duration-700 ease-out ${
          exploring ? 'scale-[1.06]' : 'scale-100'
        }`}
        fill="none"
      >
        <defs>
          <radialGradient id="atriumPortalGlow" cx="50%" cy="44%" r="36%">
            <stop offset="0%" stopColor="#F1EFEA" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#8FA395" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#08090B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="atriumOrangeCore" cx="50%" cy="48%" r="20%">
            <stop offset="0%" stopColor="#FF5A1F" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#08090B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="900" fill="#08090B" />
        <rect width="1440" height="900" fill="url(#atriumPortalGlow)" />
        <rect width="1440" height="900" fill="url(#atriumOrangeCore)" />

        {/* Overhead linear light slits in perspective */}
        <line x1="420" y1="0" x2="620" y2="220" stroke="#F1EFEA" strokeWidth="2" strokeOpacity="0.35" />
        <line x1="1020" y1="0" x2="820" y2="220" stroke="#F1EFEA" strokeWidth="2" strokeOpacity="0.35" />
        <line x1="720" y1="0" x2="720" y2="200" stroke="#F1EFEA" strokeWidth="2" strokeOpacity="0.22" />

        {/* Chamber back wall & brutalist vertical ribs */}
        <rect x="440" y="210" width="560" height="390" fill="#0E1013" stroke="#26292E" strokeWidth="1.5" />
        <line x1="0" y1="0" x2="440" y2="210" stroke="#1E2126" strokeWidth="1.5" />
        <line x1="1440" y1="0" x2="1000" y2="210" stroke="#1E2126" strokeWidth="1.5" />
        <line x1="0" y1="900" x2="440" y2="600" stroke="#26292E" strokeWidth="1.5" />
        <line x1="1440" y1="900" x2="1000" y2="600" stroke="#26292E" strokeWidth="1.5" />

        {/* Recessed rear portal aperture */}
        <rect x="650" y="270" width="140" height="330" fill="#14171C" stroke="#3A3D43" strokeWidth="1.5" />
        <line x1="720" y1="270" x2="720" y2="600" stroke="#F1EFEA" strokeWidth="1.5" strokeOpacity="0.28" />
        <line x1="650" y1="598" x2="790" y2="598" stroke="#FF5A1F" strokeWidth="2" />

        {/* Perspective floor grid */}
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1={720 + i * 260}
            y1="900"
            x2={720 + i * 86}
            y2="600"
            stroke="#22252B"
            strokeWidth="1"
          />
        ))}
        {[640, 690, 755, 835].map((y) => (
          <line key={y} x1="0" y1={y} x2="1440" y2={y} stroke="#1B1E23" strokeWidth="1" />
        ))}

        {/* Central monolith plinth */}
        <polygon points="620,650 820,650 792,580 648,580" fill="#14161A" stroke="#3A3D43" strokeWidth="1.5" />
        <line x1="628" y1="646" x2="812" y2="646" stroke="#FF5A1F" strokeWidth="2" strokeOpacity="0.85" />

        {/* Suspended Kinetic Core silhouette */}
        <g transform="translate(880, 405)">
          <g className={animated ? 'animate-slow-spin' : ''}>
            <circle cx="0" cy="0" r="134" stroke="#3A3D43" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="122" stroke="#8E9096" strokeWidth="1" strokeDasharray="4 14" />
          </g>
          <g className={animated ? 'animate-slow-spin-reverse' : ''}>
            <ellipse cx="0" cy="0" rx="98" ry="48" transform="rotate(-26)" stroke="#8FA395" strokeWidth="1.2" strokeOpacity="0.65" />
          </g>
          <path d="M 0 -92 A 92 92 0 0 1 86 -32" stroke="#FF5A1F" strokeWidth="2.75" />
          <polygon points="0,-46 42,0 0,46 -42,0" fill="#14161A" stroke="#C8C4BC" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="4" fill="#FF5A1F" />
        </g>
      </svg>

      {/* Atmospheric vignette for crisp text legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08090B]/92 via-[#08090B]/48 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090B]/90 via-transparent to-[#08090B]/55" />
    </div>
  );
}
