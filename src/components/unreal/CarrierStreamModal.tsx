import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, MonitorPlay, WifiOff } from 'lucide-react';
import {
  getPixelStreamOrigin,
  getPixelStreamUrl,
  parseUnrealIncomingEvent,
  probePixelStreamAvailability,
  type UnrealOutgoingEvent,
  type UnrealStreamStatus,
} from '../../lib/unrealBridge';
import { CarrierStreamStatus } from './CarrierStreamStatus';

interface CarrierStreamModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (target: string) => void;
}

/**
 * Opt-in Unreal Engine 5 Pixel Streaming 2 container.
 * Uses an isolated iframe bridge (postMessage with strict origin checking) so
 * zero heavy WebRTC SDK bundles are installed or loaded on the main portfolio.
 * Gracefully degrades to an offline notice when no GPU host is running.
 */
export function CarrierStreamModal({
  open,
  onClose,
  onNavigate,
}: CarrierStreamModalProps) {
  const streamUrl = getPixelStreamUrl();
  const streamOrigin = streamUrl ? getPixelStreamOrigin(streamUrl) : null;
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<UnrealStreamStatus>('idle');
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const sendCommand = useCallback(
    (cmd: UnrealOutgoingEvent) => {
      if (!streamOrigin || !iframeRef.current?.contentWindow) return;
      iframeRef.current.contentWindow.postMessage(cmd, streamOrigin);
    },
    [streamOrigin]
  );

  // Check reachability whenever modal opens
  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setHoveredLabel(null);
      return;
    }

    if (!streamUrl) {
      setStatus('offline');
      return;
    }

    let cancelled = false;
    setStatus('checking');

    probePixelStreamAvailability(streamUrl, 2500).then((reachable) => {
      if (cancelled) return;
      setStatus(reachable ? 'connecting' : 'offline');
    });

    return () => {
      cancelled = true;
    };
  }, [open, streamUrl]);

  // Connection timeout fallback (8 seconds)
  useEffect(() => {
    if (status !== 'connecting') return;
    const timer = window.setTimeout(() => {
      setStatus('error');
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [status]);

  // Listen for ESC and validated UE5 -> React navigation messages
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const onMessage = (e: MessageEvent) => {
      if (!streamOrigin || e.origin !== streamOrigin) return;
      const evt = parseUnrealIncomingEvent(e.data);
      if (!evt) return;

      if (evt.type === 'ready') {
        setStatus('live');
        sendCommand({ type: 'setMode', mode: 'stationClick' });
      } else if (evt.type === 'hoverStation') {
        setHoveredLabel(`${evt.code} // ${evt.label}`);
      } else if (evt.type === 'navigate') {
        onClose();
        onNavigate(evt.target);
      }
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('message', onMessage);
    };
  }, [open, streamOrigin, onClose, onNavigate, sendCommand]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-void text-ink-primary"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Unreal Engine 5 Stream"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-grid bg-surface px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-2 border border-grid bg-void px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-ink-primary uppercase transition-colors hover:border-signal hover:text-signal cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Exit Stream [ESC]</span>
          </button>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
            COMMAND CARRIER // UE5 PIXEL STREAMING 2
          </span>
        </div>

        <div className="flex items-center gap-3">
          {hoveredLabel && (
            <span className="hidden md:inline font-mono text-[10px] tracking-[0.12em] text-signal uppercase">
              {hoveredLabel}
            </span>
          )}
          <CarrierStreamStatus status={status} />
        </div>
      </div>

      {/* Stream Viewport or Clean Offline Fallback */}
      <div className="relative flex flex-1 items-center justify-center bg-void">
        {streamUrl && (status === 'connecting' || status === 'live') ? (
          <iframe
            ref={iframeRef}
            src={streamUrl}
            title="CommandCarrier — Live Unreal Engine 5 Session"
            className="h-full w-full border-0"
            allow="autoplay; fullscreen; gamepad"
            onLoad={() => {
              // Keep connecting until UE5 posts { type: 'ready' }, or treat load as live if silent
              window.setTimeout(() => {
                setStatus((prev) => (prev === 'connecting' ? 'live' : prev));
              }, 1200);
            }}
            onError={() => setStatus('error')}
          />
        ) : (
          <div className="mx-4 max-w-lg border border-grid bg-surface p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3 font-mono text-xs tracking-[0.14em] text-signal uppercase">
              {status === 'checking' ? (
                <MonitorPlay className="h-5 w-5" />
              ) : (
                <WifiOff className="h-5 w-5" />
              )}
              <span>
                {status === 'checking'
                  ? 'Checking GPU Host Availability'
                  : 'Interactive UE5 Stream Currently Offline'}
              </span>
            </div>
            <p className="font-sans text-sm leading-relaxed text-ink-secondary">
              {status === 'checking'
                ? 'Probing the configured Pixel Streaming 2 endpoint for an active session.'
                : 'Live Unreal Engine streaming runs on demand from a dedicated GPU host and is not required to browse this portfolio. Return to the Command Bridge to explore every section and project case study.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 border-t border-grid pt-5">
              <button
                type="button"
                onClick={onClose}
                className="clip-cut-sm inline-flex min-h-[42px] items-center gap-2 bg-signal px-5 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-void uppercase hover:bg-signal-hi cursor-pointer"
              >
                <span>Return to Portfolio</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
