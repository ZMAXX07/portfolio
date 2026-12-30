import type { ProjectCaseStudy } from '../../data/projects';

interface SchematicPlateProps {
  variant: ProjectCaseStudy['plateVariant'];
  index: string;
  title: string;
  aspect?: 'wide' | 'portrait';
  conceptual?: boolean;
}

/**
 * Bespoke architectural / editorial schematic plates for all seven projects.
 * Deliberately styled as minimalist technical diagrams — never fake UI screenshots.
 */
export function SchematicPlate({
  variant,
  index,
  title,
  aspect = 'wide',
  conceptual = false,
}: SchematicPlateProps) {
  const aspectClass = aspect === 'portrait' ? 'aspect-[4/5] sm:aspect-[5/5]' : 'aspect-[16/10]';

  return (
    <div
      className={`group/plate relative w-full overflow-hidden border border-grid bg-surface ${aspectClass}`}
      aria-label={`${title} ${conceptual ? 'conceptual workflow' : 'architectural'} schematic plate`}
      role="img"
    >
      {/* Subtle architectural drafting grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(38,41,46,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(38,41,46,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Top plate telemetry bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-grid/80 bg-void/60 px-4 py-2.5 font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
        <span className="font-tabular">
          PLATE <span className="text-signal">{index}</span>
        </span>
        <span className={conceptual ? 'text-ink-secondary' : 'text-sage'}>
          {conceptual ? 'CONCEPT SCHEMATIC' : 'SYSTEM SCHEMATIC'}
        </span>
      </div>

      {/* Bespoke geometric diagram per project */}
      <div className="relative z-10 flex h-[calc(100%-64px)] w-full items-center justify-center p-6 sm:p-8 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/plate:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/plate:scale-100">
        {variant === 'orqestra' && <OrqestraDiagram />}
        {variant === 'motionbeast' && <MotionBeastDiagram />}
        {variant === 'vbcua' && <VbcuaDiagram />}
        {variant === 'notx' && <NotxDiagram />}
        {variant === 'ai-detection' && <AiDetectionDiagram />}
        {variant === 'kai-notes' && <KaiNotesDiagram />}
        {variant === 'eduvault' && <EduVaultDiagram />}
      </div>

      {/* Bottom caption line */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between border-t border-grid/80 bg-void/65 px-4 py-2 font-mono text-[10px] tracking-[0.1em] text-ink-muted uppercase">
        <span className="truncate">{title}</span>
        <span className="shrink-0 text-ink-muted">
          {conceptual ? 'REPO SPEC PENDING' : 'SCHEMATIC ONLY'}
        </span>
      </div>

      {/* Corner registration ticks (shift to Signal Orange on hover) */}
      <span className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-transparent transition-colors duration-300 group-hover/plate:border-signal" />
      <span className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-transparent transition-colors duration-300 group-hover/plate:border-signal" />
      <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-transparent transition-colors duration-300 group-hover/plate:border-signal" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-transparent transition-colors duration-300 group-hover/plate:border-signal" />
    </div>
  );
}

function OrqestraDiagram() {
  return (
    <svg viewBox="0 0 420 220" className="h-full w-full max-w-[440px]" fill="none" aria-hidden="true">
      <rect x="16" y="34" width="388" height="152" stroke="#212E3D" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="94" y1="110" x2="150" y2="110" stroke="#6AB8E0" strokeWidth="1.25" />
      <line x1="210" y1="110" x2="266" y2="110" stroke="#F08C2E" strokeWidth="1.5" />
      <line x1="326" y1="110" x2="366" y2="110" stroke="#6AB8E0" strokeWidth="1.25" />

      <rect x="34" y="84" width="60" height="52" fill="#070A0F" stroke="#A8B6C6" strokeWidth="1.25" />
      <text x="64" y="108" textAnchor="middle" fill="#EEF2F6" fontSize="9" fontFamily="monospace">INTAKE</text>
      <text x="64" y="121" textAnchor="middle" fill="#7F92A6" fontSize="7" fontFamily="monospace">ORDER</text>

      <rect x="150" y="76" width="60" height="68" fill="#070A0F" stroke="#F08C2E" strokeWidth="1.5" />
      <circle cx="180" cy="96" r="6" stroke="#F08C2E" strokeWidth="1.25" />
      <circle cx="180" cy="96" r="2" fill="#F08C2E" />
      <text x="180" y="118" textAnchor="middle" fill="#EEF2F6" fontSize="8.5" fontFamily="monospace">GEMINI</text>
      <text x="180" y="131" textAnchor="middle" fill="#F5A14B" fontSize="7" fontFamily="monospace">AI PARSE</text>

      <rect x="266" y="84" width="60" height="52" fill="#070A0F" stroke="#6AB8E0" strokeWidth="1.25" />
      <text x="296" y="108" textAnchor="middle" fill="#EEF2F6" fontSize="8.5" fontFamily="monospace">APPROVE</text>
      <text x="296" y="121" textAnchor="middle" fill="#6AB8E0" fontSize="7" fontFamily="monospace">HUMAN</text>

      <rect x="366" y="88" width="26" height="44" fill="#121A24" stroke="#EEF2F6" strokeWidth="1.25" />
      <line x1="371" y1="99" x2="387" y2="99" stroke="#7F92A6" strokeWidth="1" />
      <line x1="371" y1="106" x2="387" y2="106" stroke="#7F92A6" strokeWidth="1" />
      <line x1="371" y1="113" x2="383" y2="113" stroke="#F08C2E" strokeWidth="1.25" />

      <line x1="46" y1="162" x2="374" y2="162" stroke="#212E3D" strokeWidth="1" />
      <text x="210" y="175" textAnchor="middle" fill="#7F92A6" fontSize="7.5" fontFamily="monospace" letterSpacing="1.6">
        POSTGRESQL · TRANSACTION-SAFE STOCK · SEQUENTIAL PDF
      </text>
      <text x="210" y="24" textAnchor="middle" fill="#6AB8E0" fontSize="7.5" fontFamily="monospace" letterSpacing="1.6">
        MULTI-TENANT REAL-TIME SYNC
      </text>
    </svg>
  );
}

function MotionBeastDiagram() {
  const tracks = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <svg viewBox="0 0 420 220" className="h-full w-full max-w-[440px]" fill="none" aria-hidden="true">
      <line x1="32" y1="38" x2="388" y2="38" stroke="#7F92A6" strokeWidth="1" />
      {Array.from({ length: 19 }).map((_, i) => (
        <line
          key={i}
          x1={32 + i * 19.7}
          y1={i % 3 === 0 ? 28 : 33}
          x2={32 + i * 19.7}
          y2="38"
          stroke={i % 3 === 0 ? '#A8B6C6' : '#36495E'}
          strokeWidth="1"
        />
      ))}
      {tracks.map((t) => {
        const y = 52 + t * 18;
        const start = 40 + ((t * 47) % 120);
        const w = 90 + ((t * 63) % 180);
        const isAccent = t === 2 || t === 5;
        return (
          <g key={t}>
            <line x1="32" y1={y + 6} x2="388" y2={y + 6} stroke="#1C2836" strokeWidth="1" />
            <rect
              x={start}
              y={y}
              width={Math.min(w, 384 - start)}
              height="11"
              fill={isAccent ? '#121A24' : '#0C1118'}
              stroke={isAccent ? '#6AB8E0' : '#36495E'}
              strokeWidth="1"
            />
          </g>
        );
      })}
      <line x1="232" y1="22" x2="232" y2="196" stroke="#F08C2E" strokeWidth="1.5" />
      <polygon points="226,22 238,22 232,31" fill="#F08C2E" />
      <text x="32" y="209" fill="#7F92A6" fontSize="7.5" fontFamily="monospace" letterSpacing="1.4">
        14-TRACK · 130 FX · 57 API · 119 TESTS
      </text>
      <text x="388" y="209" textAnchor="end" fill="#F5A14B" fontSize="7.5" fontFamily="monospace">
        WS SYNC
      </text>
    </svg>
  );
}

function VbcuaDiagram() {
  const bars = [14, 28, 44, 22, 56, 38, 66, 48, 30, 58, 72, 40, 26, 52, 34, 62, 42, 18, 36, 24];
  return (
    <svg viewBox="0 0 420 220" className="h-full w-full max-w-[440px]" fill="none" aria-hidden="true">
      <line x1="28" y1="88" x2="392" y2="88" stroke="#212E3D" strokeWidth="1" />
      {bars.map((h, i) => {
        const x = 36 + i * 18;
        const active = i >= 6 && i <= 12;
        return (
          <line
            key={i}
            x1={x}
            y1={88 - h * 0.58}
            x2={x}
            y2={88 + h * 0.58}
            stroke={active ? '#F08C2E' : '#6AB8E0'}
            strokeWidth="2.5"
            opacity={active ? 0.95 : 0.55}
          />
        );
      })}
      <line x1="60" y1="158" x2="360" y2="158" stroke="#36495E" strokeWidth="1" />
      {[
        { x: 60, t: 'WHISPER', c: '#EEF2F6' },
        { x: 160, t: 'EMBEDDINGS', c: '#6AB8E0' },
        { x: 260, t: 'LIBROSA', c: '#6AB8E0' },
        { x: 360, t: 'GEMINI', c: '#F08C2E' },
      ].map((n) => (
        <g key={n.t}>
          <circle cx={n.x} cy="158" r="5" fill="#070A0F" stroke={n.c} strokeWidth="1.5" />
          <text x={n.x} y="180" textAnchor="middle" fill={n.c} fontSize="8" fontFamily="monospace" letterSpacing="1">
            {n.t}
          </text>
        </g>
      ))}
      <text x="210" y="206" textAnchor="middle" fill="#7F92A6" fontSize="7.5" fontFamily="monospace" letterSpacing="1.4">
        WEIGHTED SCORE · JWT AUTH · PDF REPORT
      </text>
    </svg>
  );
}

function NotxDiagram() {
  return (
    <svg viewBox="0 0 280 280" className="h-full w-full max-w-[260px]" fill="none" aria-hidden="true">
      <rect x="34" y="34" width="212" height="212" stroke="#212E3D" strokeWidth="1" />
      <rect x="48" y="48" width="52" height="52" stroke="#EEF2F6" strokeWidth="1.5" />
      <rect x="64" y="64" width="20" height="20" fill="#F08C2E" />
      <rect x="180" y="48" width="52" height="52" stroke="#EEF2F6" strokeWidth="1.5" />
      <rect x="196" y="64" width="20" height="20" fill="#6AB8E0" />
      <rect x="48" y="180" width="52" height="52" stroke="#EEF2F6" strokeWidth="1.5" />
      <rect x="64" y="196" width="20" height="20" fill="#6AB8E0" />
      <line x1="100" y1="74" x2="180" y2="74" stroke="#36495E" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="74" y1="100" x2="74" y2="180" stroke="#36495E" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="100" y1="206" x2="206" y2="100" stroke="#6AB8E0" strokeWidth="1" opacity="0.55" />
      <circle cx="140" cy="140" r="24" fill="#070A0F" stroke="#F08C2E" strokeWidth="1.25" />
      <text x="140" y="143" textAnchor="middle" fill="#EEF2F6" fontSize="9" fontFamily="monospace">PWA</text>
      <rect x="166" y="176" width="16" height="16" fill="#121A24" stroke="#A8B6C6" strokeWidth="1" />
      <rect x="190" y="176" width="16" height="16" fill="#121A24" stroke="#6AB8E0" strokeWidth="1" />
      <rect x="214" y="176" width="16" height="16" fill="#121A24" stroke="#36495E" strokeWidth="1" />
      <rect x="166" y="200" width="16" height="16" fill="#121A24" stroke="#36495E" strokeWidth="1" />
      <rect x="190" y="200" width="16" height="16" fill="#F08C2E" opacity="0.85" />
      <rect x="214" y="200" width="16" height="16" fill="#121A24" stroke="#A8B6C6" strokeWidth="1" />
      <text x="140" y="264" textAnchor="middle" fill="#7F92A6" fontSize="7.5" fontFamily="monospace" letterSpacing="1.4">
        EVENTS · QR · DIRECTORY · MESSAGING
      </text>
    </svg>
  );
}

/**
 * 05 — AI Content Detection System: Dual-lane Text & Image Analysis Pipeline
 */
function AiDetectionDiagram() {
  return (
    <svg viewBox="0 0 420 220" className="h-full w-full max-w-[440px]" fill="none" aria-hidden="true">
      {/* Upper lane: Text token inspection */}
      <rect x="22" y="34" width="112" height="60" fill="#070A0F" stroke="#6AB8E0" strokeWidth="1.25" />
      <line x1="34" y1="50" x2="112" y2="50" stroke="#A8B6C6" strokeWidth="2" />
      <line x1="34" y1="62" x2="96" y2="62" stroke="#6AB8E0" strokeWidth="2" />
      <line x1="34" y1="74" x2="120" y2="74" stroke="#36495E" strokeWidth="2" />
      <text x="78" y="88" textAnchor="middle" fill="#6AB8E0" fontSize="7" fontFamily="monospace" letterSpacing="1.2">
        TEXT INPUT
      </text>

      {/* Lower lane: Image patch scan grid */}
      <rect x="22" y="120" width="112" height="68" fill="#070A0F" stroke="#F08C2E" strokeWidth="1.25" />
      {[0, 1, 2, 3].map((c) =>
        [0, 1, 2].map((r) => (
          <rect
            key={`${c}-${r}`}
            x={36 + c * 22}
            y={130 + r * 14}
            width="16"
            height="10"
            fill={c === 2 && r === 1 ? '#F08C2E' : '#121A24'}
            stroke={c === 2 && r === 1 ? '#F08C2E' : '#36495E'}
            strokeWidth="0.8"
          />
        ))
      )}
      <text x="78" y="182" textAnchor="middle" fill="#F5A14B" fontSize="7" fontFamily="monospace" letterSpacing="1.2">
        IMAGE GRID
      </text>

      {/* Converging analysis connectors */}
      <path d="M134 64 H194 V96 H224" stroke="#6AB8E0" strokeWidth="1.25" />
      <path d="M134 154 H194 V120 H224" stroke="#F08C2E" strokeWidth="1.25" />

      {/* Center analysis prism */}
      <rect x="224" y="68" width="84" height="80" fill="#0C1118" stroke="#A8B6C6" strokeWidth="1.25" />
      <polygon points="266,82 292,108 266,134 240,108" fill="#070A0F" stroke="#F08C2E" strokeWidth="1.25" />
      <circle cx="266" cy="108" r="3" fill="#F08C2E" />
      <text x="266" y="143" textAnchor="middle" fill="#EEF2F6" fontSize="7" fontFamily="monospace" letterSpacing="1">
        INSPECT
      </text>

      {/* Output evaluation gate */}
      <line x1="308" y1="108" x2="342" y2="108" stroke="#A8B6C6" strokeWidth="1.25" />
      <rect x="342" y="78" width="56" height="60" fill="#070A0F" stroke="#6AB8E0" strokeWidth="1.25" />
      <line x1="354" y1="98" x2="386" y2="98" stroke="#6AB8E0" strokeWidth="1.5" />
      <line x1="354" y1="108" x2="378" y2="108" stroke="#36495E" strokeWidth="1.5" />
      <line x1="354" y1="118" x2="382" y2="118" stroke="#F08C2E" strokeWidth="1.5" />

      <text x="210" y="208" textAnchor="middle" fill="#7F92A6" fontSize="7.5" fontFamily="monospace" letterSpacing="1.4">
        DUAL-MODAL PIPELINE · TEXT &amp; IMAGE INSPECTION
      </text>
    </svg>
  );
}

/**
 * 06 — KAI NOTES: AI Study-Note Generation & Learning Workflow
 */
function KaiNotesDiagram() {
  return (
    <svg viewBox="0 0 420 220" className="h-full w-full max-w-[440px]" fill="none" aria-hidden="true">
      {/* Unstructured source document */}
      <rect x="26" y="54" width="84" height="106" fill="#070A0F" stroke="#36495E" strokeWidth="1.25" />
      <line x1="38" y1="74" x2="96" y2="74" stroke="#7F92A6" strokeWidth="1.5" />
      <line x1="38" y1="86" x2="88" y2="86" stroke="#7F92A6" strokeWidth="1.5" />
      <line x1="38" y1="98" x2="98" y2="98" stroke="#36495E" strokeWidth="1.5" />
      <line x1="38" y1="110" x2="82" y2="110" stroke="#36495E" strokeWidth="1.5" />
      <line x1="38" y1="122" x2="94" y2="122" stroke="#36495E" strokeWidth="1.5" />
      <text x="68" y="148" textAnchor="middle" fill="#7F92A6" fontSize="7" fontFamily="monospace" letterSpacing="1">
        RAW INPUT
      </text>

      {/* Connector to AI synthesis */}
      <line x1="110" y1="107" x2="156" y2="107" stroke="#F08C2E" strokeWidth="1.5" />

      {/* AI Synthesis ring node */}
      <circle cx="192" cy="107" r="36" fill="#0C1118" stroke="#F08C2E" strokeWidth="1.5" />
      <circle cx="192" cy="107" r="24" stroke="#36495E" strokeWidth="1" strokeDasharray="3 4" />
      <text x="192" y="105" textAnchor="middle" fill="#EEF2F6" fontSize="8.5" fontFamily="monospace">AI</text>
      <text x="192" y="117" textAnchor="middle" fill="#F5A14B" fontSize="6.5" fontFamily="monospace" letterSpacing="0.8">
        SYNTH
      </text>

      {/* Connector to structured notes */}
      <line x1="228" y1="107" x2="274" y2="107" stroke="#6AB8E0" strokeWidth="1.5" />

      {/* Structured output note sheet */}
      <rect x="274" y="42" width="120" height="124" fill="#070A0F" stroke="#6AB8E0" strokeWidth="1.5" />
      <rect x="286" y="54" width="38" height="8" fill="#F08C2E" />
      <line x1="286" y1="74" x2="380" y2="74" stroke="#EEF2F6" strokeWidth="1.5" />
      <circle cx="290" cy="92" r="2.2" fill="#6AB8E0" />
      <line x1="298" y1="92" x2="372" y2="92" stroke="#A8B6C6" strokeWidth="1.25" />
      <circle cx="290" cy="108" r="2.2" fill="#6AB8E0" />
      <line x1="298" y1="108" x2="362" y2="108" stroke="#A8B6C6" strokeWidth="1.25" />
      <circle cx="290" cy="124" r="2.2" fill="#6AB8E0" />
      <line x1="298" y1="124" x2="376" y2="124" stroke="#7F92A6" strokeWidth="1.25" />
      <text x="334" y="152" textAnchor="middle" fill="#6AB8E0" fontSize="7" fontFamily="monospace" letterSpacing="1">
        STUDY NOTES
      </text>

      {/* Curved active review loop below */}
      <path d="M334 166 V186 H192 V143" stroke="#36495E" strokeWidth="1" strokeDasharray="4 4" />
      <polygon points="188,148 192,141 196,148" fill="#6AB8E0" />
      <text x="263" y="198" textAnchor="middle" fill="#7F92A6" fontSize="7.5" fontFamily="monospace" letterSpacing="1.4">
        STUDY LOOP · GENERATE &amp; REVIEW
      </text>
    </svg>
  );
}

/**
 * 07 — EduVault (EduNotes): Educational Resource Management & Distribution
 */
function EduVaultDiagram() {
  return (
    <svg viewBox="0 0 420 220" className="h-full w-full max-w-[440px]" fill="none" aria-hidden="true">
      {/* Stacked indexed vault layers */}
      {[0, 1, 2].map((i) => {
        const y = 42 + i * 42;
        const accent = i === 1 ? '#F08C2E' : '#6AB8E0';
        return (
          <g key={i}>
            <rect x="28" y={y} width="128" height="30" fill="#070A0F" stroke={i === 1 ? '#F08C2E' : '#A8B6C6'} strokeWidth="1.2" />
            <rect x="36" y={y + 10} width="10" height="10" fill={accent} />
            <line x1="56" y1={y + 12} x2="128" y2={y + 12} stroke="#A8B6C6" strokeWidth="1.25" />
            <line x1="56" y1={y + 20} x2="108" y2={y + 20} stroke="#36495E" strokeWidth="1.25" />
            {/* Feed lines to distribution hub */}
            <line x1="156" y1={y + 15} x2="216" y2="100" stroke="#36495E" strokeWidth="1" />
          </g>
        );
      })}

      {/* Central indexed vault router */}
      <rect x="206" y="70" width="76" height="60" fill="#0C1118" stroke="#F08C2E" strokeWidth="1.5" />
      <line x1="218" y1="88" x2="270" y2="88" stroke="#EEF2F6" strokeWidth="1.25" />
      <line x1="218" y1="100" x2="258" y2="100" stroke="#6AB8E0" strokeWidth="1.25" />
      <line x1="218" y1="112" x2="266" y2="112" stroke="#F08C2E" strokeWidth="1.25" />
      <text x="244" y="144" textAnchor="middle" fill="#F5A14B" fontSize="7" fontFamily="monospace" letterSpacing="1.1">
        INDEX HUB
      </text>

      {/* Distribution channels */}
      {[48, 100, 152].map((cy, idx) => (
        <g key={cy}>
          <line x1="282" y1="100" x2="338" y2={cy} stroke={idx === 1 ? '#6AB8E0' : '#36495E'} strokeWidth="1.25" />
          <rect x="338" y={cy - 14} width="54" height="28" fill="#070A0F" stroke={idx === 1 ? '#6AB8E0' : '#A8B6C6'} strokeWidth="1.1" />
          <circle cx="350" cy={cy} r="3" fill={idx === 1 ? '#6AB8E0' : '#EEF2F6'} />
          <line x1="358" y1={cy} x2="382" y2={cy} stroke="#7F92A6" strokeWidth="1.25" />
        </g>
      ))}

      <text x="210" y="206" textAnchor="middle" fill="#7F92A6" fontSize="7.5" fontFamily="monospace" letterSpacing="1.4">
        RESOURCE VAULT · ORGANIZED CONTENT DISTRIBUTION
      </text>
    </svg>
  );
}
