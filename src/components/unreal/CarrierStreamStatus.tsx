import type { UnrealStreamStatus } from '../../lib/unrealBridge';

interface CarrierStreamStatusProps {
  status: UnrealStreamStatus;
  label?: string;
}

const STATUS_META: Record<
  UnrealStreamStatus,
  { text: string; dotClass: string; textClass: string }
> = {
  idle: {
    text: 'UE5 MEDIA // READY',
    dotClass: 'bg-sage',
    textClass: 'text-sage',
  },
  checking: {
    text: 'PROBE // CHECKING STREAM',
    dotClass: 'bg-signal animate-pulse',
    textClass: 'text-signal',
  },
  connecting: {
    text: 'WEBRTC // CONNECTING',
    dotClass: 'bg-signal animate-pulse',
    textClass: 'text-signal',
  },
  live: {
    text: 'UE5 STREAM // LIVE',
    dotClass: 'bg-sage',
    textClass: 'text-sage',
  },
  offline: {
    text: 'STREAM // OFFLINE',
    dotClass: 'bg-ink-muted',
    textClass: 'text-ink-muted',
  },
  error: {
    text: 'STREAM // UNAVAILABLE',
    dotClass: 'bg-signal',
    textClass: 'text-ink-secondary',
  },
};

export function CarrierStreamStatus({ status, label }: CarrierStreamStatusProps) {
  const meta = STATUS_META[status];
  return (
    <div
      className="inline-flex items-center gap-2 border border-grid bg-void/88 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase backdrop-blur-sm"
      role="status"
      aria-live="polite"
    >
      <span className={`h-1.5 w-1.5 shrink-0 ${meta.dotClass}`} aria-hidden="true" />
      <span className={meta.textClass}>{label ?? meta.text}</span>
    </div>
  );
}
