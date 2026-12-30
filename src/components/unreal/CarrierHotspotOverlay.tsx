import { ArrowUpRight } from 'lucide-react';
import { DECK_NAV_LOCATIONS, type CarrierLocationId } from '../../data/carrier';

interface CarrierHotspotOverlayProps {
  onSelectSection: (targetSection: string) => void;
  onFocusSector?: (sector: CarrierLocationId) => void;
}

/**
 * Spatial hotspot positions aligned with the approved UE5 Command Bridge framing:
 * - LOC-03 Mission Hangar (port tactical console)
 * - LOC-04 Technology Armory (starboard equipment bay)
 * - LOC-05 Player Quarters (far starboard alcove)
 * - LOC-05B Service Record (center forward command desk)
 * - LOC-06 Communications Deck (rear/flank comms relay bulkhead)
 *
 * Fully keyboard-accessible buttons (zero Pointer Lock) so visitors can explore
 * pre-rendered UE5 cinematic scenes with instant navigation to portfolio sections.
 */
const HOTSPOT_COORDS: Record<Exclude<CarrierLocationId, 'bridge'>, { left: string; top: string }> = {
  quarters: { left: '72%', top: '44%' },
  missions: { left: '22%', top: '56%' },
  armory: { left: '76%', top: '60%' },
  record: { left: '49%', top: '48%' },
  comms: { left: '34%', top: '34%' },
};

export function CarrierHotspotOverlay({
  onSelectSection,
  onFocusSector,
}: CarrierHotspotOverlayProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 hidden md:block"
      aria-label="Command Bridge Interactive Stations"
    >
      {DECK_NAV_LOCATIONS.map((loc) => {
        const pos = HOTSPOT_COORDS[loc.id as Exclude<CarrierLocationId, 'bridge'>];
        return (
          <button
            key={loc.id}
            type="button"
            style={{ left: pos.left, top: pos.top }}
            onClick={() => onSelectSection(loc.targetSection)}
            onMouseEnter={() => onFocusSector?.(loc.id)}
            onFocus={() => onFocusSector?.(loc.id)}
            className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-2 border border-grid/90 bg-void/82 px-3 py-1.5 text-left backdrop-blur-sm transition-colors hover:border-signal hover:bg-surface cursor-pointer"
            aria-label={`${loc.code} ${loc.label}: Open ${loc.subtitle}`}
          >
            <span className="h-2 w-2 shrink-0 bg-signal" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.12em] text-ink-primary uppercase whitespace-nowrap">
              <span className="mr-1.5 text-signal">{loc.code}</span>
              {loc.shortLabel}
            </span>
            <ArrowUpRight className="h-3 w-3 shrink-0 text-ink-muted transition-colors group-hover:text-signal" />
          </button>
        );
      })}
    </div>
  );
}
