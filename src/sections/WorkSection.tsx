import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { PROJECTS, type ProjectCaseStudy } from '../data/projects';
import { SchematicPlate } from '../components/ui/SchematicPlate';
import { EASE_EDITORIAL } from '../lib/sceneState';

type FilterKey = 'ALL' | 'SYSTEMS' | 'AI' | 'VERIFIED' | 'PENDING';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'ALL', label: 'ALL' },
  { key: 'SYSTEMS', label: 'SYSTEMS' },
  { key: 'AI', label: 'AI / NLP' },
  { key: 'VERIFIED', label: 'FULL SPEC' },
  { key: 'PENDING', label: 'SPEC PENDING' },
];

function matchesFilter(project: ProjectCaseStudy, key: FilterKey): boolean {
  if (key === 'ALL') return true;
  if (key === 'VERIFIED') return !project.detailsPending;
  if (key === 'PENDING') return Boolean(project.detailsPending);
  if (key === 'AI') {
    return (
      project.category.toLowerCase().includes('ai') ||
      project.category.toLowerCase().includes('nlp')
    );
  }
  return (
    project.category.toLowerCase().includes('operations') ||
    project.category.toLowerCase().includes('media') ||
    project.category.toLowerCase().includes('pwa') ||
    project.category.toLowerCase().includes('educational')
  );
}

/**
 * Reusable Mission Briefing content used both inside the desktop sticky right stage
 * and inline directly below the active project tile on mobile / tablet (< lg).
 */
function MissionBriefing({
  mission,
  compact = false,
}: {
  mission: ProjectCaseStudy;
  compact?: boolean;
}) {
  return (
    <div>
      {/* Tactical Schematic */}
      <div className="border-b border-grid">
        <SchematicPlate
          variant={mission.plateVariant}
          index={mission.index}
          title={mission.title}
          aspect="wide"
          conceptual={mission.detailsPending}
        />
      </div>

      {/* Mission Briefing Details */}
      <div className={compact ? 'space-y-4 p-4 sm:p-6' : 'space-y-6 p-6 sm:p-8'}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
              MSN-{mission.index} // {mission.subtitle}
            </p>
            <h3
              className={`mt-1 font-display font-extrabold uppercase tracking-tight text-ink-primary ${
                compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {mission.title}
            </h3>
          </div>

          {mission.liveUrl && (
            <span className="inline-flex items-center gap-1.5 border border-signal bg-signal/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] text-signal uppercase">
              <span className="h-1.5 w-1.5 bg-signal" />
              LIVE DEPLOY
            </span>
          )}
        </div>

        <p className="font-sans text-sm leading-[1.7] text-ink-secondary sm:text-base">
          {mission.summary}
        </p>

        {mission.highlights && (
          <div className="grid grid-cols-2 gap-px border border-grid bg-grid sm:grid-cols-4">
            {mission.highlights.map((h) => (
              <div key={h.label} className="bg-void px-3.5 py-3">
                <p className="font-display text-xl font-bold text-ink-primary font-tabular">
                  {h.value}
                </p>
                <p className="font-mono text-[9px] tracking-[0.1em] text-ink-muted uppercase">
                  {h.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Verified stack or honest pending notice */}
        {mission.techStack.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {mission.techStack.map((tech) => (
              <span
                key={tech}
                className="border border-grid bg-void px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-ink-primary uppercase"
              >
                {tech}
              </span>
            ))}
          </div>
        ) : (
          <div className="border border-grid border-l-2 border-l-signal bg-void px-4 py-3 font-mono text-[11px] text-ink-muted">
            Verified tech stack, metrics &amp; repository link are currently pending confirmation.
          </div>
        )}

        {/* Actions */}
        <div className={`flex flex-wrap items-center gap-3 border-t border-grid ${compact ? 'pt-4' : 'gap-4 pt-6'}`}>
          <Link
            href={`/work/${mission.slug}`}
            className="clip-cut inline-flex min-h-[46px] items-center gap-2 bg-signal px-5 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase hover:bg-signal-hi transition-colors sm:min-h-[48px] sm:px-6 sm:py-3"
          >
            <span>Open Full Dossier</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </Link>

          {mission.liveUrl && (
            <a
              href={mission.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 border border-grid bg-void px-4 py-2.5 font-mono text-xs tracking-[0.12em] text-ink-primary uppercase hover:border-sage hover:text-sage transition-colors sm:min-h-[48px] sm:px-5 sm:py-3"
            >
              <span>Launch Live</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * SEC-02 // MISSION DATABASE — Authentic AAA Split-View Mission Select Console.
 * Desktop (lg+): Left selector list + sticky right briefing stage.
 * Mobile / Tablet (< lg): Tapping a project tile expands its briefing directly beneath it.
 */
export function WorkSection() {
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [selectedId, setSelectedId] = useState<string>(PROJECTS[0].id);
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(PROJECTS[0].id);

  const filtered = useMemo(
    () => PROJECTS.filter((p) => matchesFilter(p, filter)),
    [filter]
  );

  const activeMission = useMemo(() => {
    return filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? PROJECTS[0];
  }, [filtered, selectedId]);

  const handleFilter = (key: FilterKey) => {
    setFilter(key);
    const nextList = PROJECTS.filter((p) => matchesFilter(p, key));
    if (nextList[0]) {
      setSelectedId(nextList[0].id);
      setMobileOpenId(null);
    }
  };

  const handleTileClick = (projId: string) => {
    setSelectedId(projId);
    // Toggle open/close on mobile & tablet (< lg) when tapping the same tile again
    setMobileOpenId((prev) => (prev === projId ? null : projId));
  };

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="cine-scene relative z-10 bg-[#0F1923]/60 text-ink-primary backdrop-blur-[1px] py-20 sm:py-28 lg:py-32"
    >
      <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Sector Header */}
        <div className="mb-10 flex flex-col gap-6 border-b border-grid pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 font-mono text-[11px] tracking-[0.18em] uppercase">
              <span className="mr-2 bg-signal px-2 py-0.5 font-semibold text-void">04</span>
              <span className="text-sage">MISSION HANGAR</span>
            </p>
            <h2
              id="work-heading"
              className="val-reveal font-display text-[clamp(2.75rem,6vw,5.25rem)] font-extrabold leading-[0.88] tracking-[0.01em] uppercase"
            >
              Select Mission
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter missions">
            {FILTERS.map((f) => {
              const count = PROJECTS.filter((p) => matchesFilter(p, f.key)).length;
              const isSelected = filter === f.key;
              return (
                <button
                  key={f.key}
                  id={`mission-tab-${f.key}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="mission-list-panel"
                  onClick={() => handleFilter(f.key)}
                  className={`inline-flex min-h-[42px] items-center gap-2 border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-signal bg-signal text-void font-semibold'
                      : 'border-grid bg-surface text-ink-secondary hover:border-sage hover:text-ink-primary'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className={`font-tabular ${isSelected ? 'text-void/75' : 'text-ink-muted'}`}>
                    {String(count).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Split-View Mission Select Console */}
        <div
          id="mission-list-panel"
          role="tabpanel"
          aria-labelledby={`mission-tab-${filter}`}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
        >
          {/* LEFT: Selectable Mission Index (01–07) + Mobile Inline Expansion */}
          <div
            className="flex flex-col border-y border-grid divide-y divide-grid lg:col-span-5"
            role="listbox"
            aria-label="Mission list"
          >
            {filtered.map((proj) => {
              const isActive = proj.id === activeMission.id;
              const isMobileOpen = proj.id === mobileOpenId;
              return (
                <div key={proj.id} className="bg-void">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    aria-expanded={isMobileOpen}
                    onClick={() => handleTileClick(proj.id)}
                    onMouseEnter={() => {
                      if (window.matchMedia('(pointer: fine)').matches) {
                        setSelectedId(proj.id);
                      }
                    }}
                    className={`group relative flex w-full items-center justify-between gap-4 px-4 py-5 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-elevated pl-6'
                        : 'bg-void hover:bg-surface'
                    }`}
                  >
                    {/* Crimson left target-lock bar */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-1 transition-colors ${
                        isActive ? 'bg-signal' : 'bg-transparent group-hover:bg-sage/60'
                      }`}
                    />

                    <div className="min-w-0">
                      <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.14em] uppercase">
                        <span className={isActive ? 'text-signal font-semibold' : 'text-ink-muted'}>
                          MSN-{proj.index}
                        </span>
                        <span className="text-grid">//</span>
                        <span className={proj.liveUrl ? 'text-signal' : proj.detailsPending ? 'text-ink-muted' : 'text-sage'}>
                          {proj.liveUrl ? 'LIVE' : proj.detailsPending ? 'SPEC PENDING' : 'VERIFIED'}
                        </span>
                      </div>
                      <h3
                        className={`mt-1 font-display text-2xl font-bold uppercase tracking-wide truncate transition-colors sm:text-3xl ${
                          isActive ? 'text-ink-primary' : 'text-ink-secondary group-hover:text-ink-primary'
                        }`}
                      >
                        {proj.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-[10px] tracking-[0.08em] text-ink-muted uppercase truncate">
                        {proj.category}
                      </p>
                    </div>

                    <ChevronRight
                      className={`h-5 w-5 shrink-0 transition-transform ${
                        isMobileOpen ? 'rotate-90 text-signal' : 'text-ink-dim group-hover:text-ink-secondary'
                      } lg:rotate-0 ${
                        isActive ? 'lg:translate-x-1 lg:text-signal' : 'lg:text-ink-dim lg:group-hover:text-ink-secondary'
                      }`}
                      strokeWidth={1.75}
                    />
                  </button>

                  {/* Mobile / Tablet Inline Details right beneath the tapped tile (tap again to close) */}
                  <AnimatePresence initial={false}>
                    {isMobileOpen && (
                      <m.div
                        key={`mobile-${proj.id}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                        className="overflow-hidden border-t border-grid bg-surface lg:hidden"
                      >
                        <MissionBriefing mission={proj} compact />
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* RIGHT: Desktop Sticky Live Mission Briefing Stage */}
          <div className="hidden lg:block lg:col-span-7">
            <div className="sticky top-24 border border-grid bg-surface">
              <AnimatePresence mode="wait">
                <m.div
                  key={activeMission.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                >
                  <MissionBriefing mission={activeMission} />
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
