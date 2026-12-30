interface CarrierFallbackProps {
  animated?: boolean;
  exploring?: boolean;
}

/**
 * Instant spacecraft Command Bridge & Planetary Vista fallback rendered in
 * crisp inline SVG/CSS before Three.js hydrates, on low-power devices, with
 * prefers-reduced-motion, or on WebGL failure/context loss.
 */
export function CarrierFallback({ animated = true, exploring = false }: CarrierFallbackProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070A0F]" aria-hidden="true">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className={`h-full w-full transition-transform duration-700 ease-out ${
          exploring ? 'scale-[1.06]' : 'scale-100'
        }`}
        fill="none"
      >
        <defs>
          <radialGradient id="planetBody" cx="62%" cy="68%" r="48%">
            <stop offset="0%" stopColor="#1B344B" />
            <stop offset="52%" stopColor="#0D1E2E" />
            <stop offset="86%" stopColor="#060D15" />
            <stop offset="100%" stopColor="#6AB8E0" stopOpacity="0.85" />
          </radialGradient>
          <radialGradient id="planetRim" cx="56%" cy="74%" r="50%">
            <stop offset="80%" stopColor="#6AB8E0" stopOpacity="0" />
            <stop offset="94%" stopColor="#6AB8E0" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#D6ECFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sunGlint" cx="76%" cy="22%" r="18%">
            <stop offset="0%" stopColor="#FFF4DC" stopOpacity="0.85" />
            <stop offset="28%" stopColor="#6AB8E0" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#070A0F" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="holoGlow" cx="79%" cy="56%" r="16%">
            <stop offset="0%" stopColor="#6AB8E0" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#070A0F" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Deep space */}
        <rect width="1440" height="900" fill="#070A0F" />
        <rect width="1440" height="900" fill="url(#sunGlint)" />

        {/* Subtle starfield dots */}
        {[
          [180, 190], [290, 140], [420, 220], [560, 150], [880, 130], [1020, 180],
          [1160, 145], [340, 280], [950, 210], [1230, 240], [640, 175], [760, 120],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.1} fill="#DCE8F2" opacity="0.7" />
        ))}

        {/* Colossal curved planet horizon */}
        <circle cx="790" cy="860" r="590" fill="url(#planetBody)" />
        <circle cx="790" cy="860" r="602" fill="url(#planetRim)" />

        {/* Subtle amber city-light arc along night side */}
        {[
          [660, 420], [685, 435], [712, 415], [740, 442], [770, 428], [620, 455],
          [820, 452], [855, 438], [600, 480],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.8" fill="#F08C2E" opacity="0.7" />
        ))}

        {/* Distant escort cruiser silhouettes */}
        <g opacity="0.8">
          <path d="M370 300 L470 296 L482 308 L360 310 Z" fill="#131D28" />
          <rect x="364" y="302" width="6" height="4" fill="#F08C2E" />
          <path d="M980 265 L1065 262 L1075 272 L974 274 Z" fill="#131D28" />
          <rect x="1068" y="266" width="5" height="3" fill="#6AB8E0" />
        </g>

        {/* Starboard Holographic Globe Glow & Wireframe */}
        <rect width="1440" height="900" fill="url(#holoGlow)" />
        <g transform="translate(1140, 485)">
          <g className={animated ? 'animate-holo-rotate' : ''}>
            <circle cx="0" cy="0" r="96" stroke="#6AB8E0" strokeWidth="1.25" opacity="0.7" />
            <ellipse cx="0" cy="0" rx="96" ry="34" stroke="#6AB8E0" strokeWidth="1" opacity="0.55" />
            <ellipse cx="0" cy="0" rx="34" ry="96" stroke="#6AB8E0" strokeWidth="1" opacity="0.45" />
            <path d="M -88 -36 A 96 96 0 0 1 88 -36" stroke="#F08C2E" strokeWidth="2" />
          </g>
        </g>

        {/* Panoramic Trapezoidal Spacecraft Canopy Frame */}
        <path
          d="M0 0 H1440 V900 H0 V0 Z M260 155 L1180 155 L1295 545 L145 545 Z"
          fill="#0C1118"
          fillRule="evenodd"
        />
        <polygon points="260,155 1180,155 1295,545 145,545" stroke="#263547" strokeWidth="3" />

        {/* Overhead curved bulkhead lighting slits */}
        <line x1="360" y1="88" x2="1080" y2="88" stroke="#6AB8E0" strokeWidth="2.5" opacity="0.65" />
        <line x1="160" y1="220" x2="195" y2="410" stroke="#F08C2E" strokeWidth="2.5" opacity="0.75" />
        <line x1="1280" y1="220" x2="1245" y2="410" stroke="#F08C2E" strokeWidth="2.5" opacity="0.75" />

        {/* Angled canopy structural struts */}
        <line x1="400" y1="155" x2="310" y2="545" stroke="#18222F" strokeWidth="18" />
        <line x1="1040" y1="155" x2="1130" y2="545" stroke="#18222F" strokeWidth="18" />
        <line x1="409" y1="155" x2="319" y2="545" stroke="#F08C2E" strokeWidth="1.5" opacity="0.7" />
        <line x1="1031" y1="155" x2="1121" y2="545" stroke="#F08C2E" strokeWidth="1.5" opacity="0.7" />

        {/* Stepped Metallic Command Deck Floor & Amber Walkway Rails */}
        <polygon points="0,900 1440,900 1280,555 160,555" fill="#0B1017" stroke="#212E3D" strokeWidth="1.5" />
        <line x1="590" y1="900" x2="675" y2="555" stroke="#F08C2E" strokeWidth="2" opacity="0.75" />
        <line x1="850" y1="900" x2="765" y2="555" stroke="#F08C2E" strokeWidth="2" opacity="0.75" />

        {/* Tiered console silhouettes with restrained ice-blue displays */}
        <polygon points="180,640 490,640 510,565 215,565" fill="#121A24" stroke="#2C3E52" strokeWidth="1.5" />
        <rect x="240" y="582" width="180" height="32" fill="#0C2234" stroke="#6AB8E0" strokeWidth="1" opacity="0.8" />
        <polygon points="950,640 1260,640 1225,565 930,565" fill="#121A24" stroke="#2C3E52" strokeWidth="1.5" />
        <rect x="990" y="582" width="180" height="32" fill="#0C2234" stroke="#6AB8E0" strokeWidth="1" opacity="0.8" />
      </svg>

      {/* Atmospheric vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070A0F]/86 via-[#070A0F]/38 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070A0F]/92 via-transparent to-[#070A0F]/48" />
    </div>
  );
}
