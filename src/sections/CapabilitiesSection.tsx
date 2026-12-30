import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ArrowUpRight } from 'lucide-react';
import { SKILL_GROUPS } from '../data/skills';
import { PROJECTS } from '../data/projects';
import { EASE_EDITORIAL } from '../lib/sceneState';

/**
 * SEC-03 // TECH ARSENAL — Blueprint Steel-Blue Horizontal Tabbed Loadout Rack.
 * Completely distinct from cards: select a Bay along the top rail to inspect
 * every skill and its connected verified missions (or switch to ALL BAYS view).
 */
export function CapabilitiesSection() {
  const [activeCode, setActiveCode] = useState<string>('ALL');

  const visibleGroups = useMemo(() => {
    if (activeCode === 'ALL') return SKILL_GROUPS;
    return SKILL_GROUPS.filter((g) => g.code === activeCode);
  }, [activeCode]);

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="cine-scene relative z-10 bg-[#16222E]/60 text-ink-primary backdrop-blur-[1px] py-20 sm:py-28 lg:py-32"
    >
      <div className="bg-carrier-grid pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col gap-5 border-b border-grid pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 font-mono text-[11px] tracking-[0.18em] uppercase">
              <span className="mr-2 bg-signal px-2 py-0.5 font-semibold text-void">LOC-04</span>
              <span className="text-sage">TECHNOLOGY ARMORY</span>
            </p>
            <h2
              id="capabilities-heading"
              className="val-reveal font-display text-[clamp(2.75rem,6vw,5.25rem)] font-extrabold leading-[0.88] tracking-[0.01em] uppercase"
            >
              System Loadout
            </h2>
          </div>

          <p className="font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
            06 Engineering Bays // No Fabricated Ratings
          </p>
        </div>

        {/* Horizontal Bay Selector Rail */}
        <div
          className="mb-8 flex flex-wrap gap-1 border-b border-grid pb-4"
          role="tablist"
          aria-label="Technology arsenal bays"
        >
          <button
            id="armory-tab-ALL"
            type="button"
            role="tab"
            aria-selected={activeCode === 'ALL'}
            aria-controls="armory-loadout-panel"
            onClick={() => setActiveCode('ALL')}
            className={`min-h-[44px] border px-4 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
              activeCode === 'ALL'
                ? 'border-signal bg-signal text-void font-semibold'
                : 'border-grid bg-void text-ink-secondary hover:border-sage hover:text-ink-primary'
            }`}
          >
            All Bays
          </button>

          {SKILL_GROUPS.map((g) => {
            const active = activeCode === g.code;
            return (
              <button
                key={g.code}
                id={`armory-tab-${g.code}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="armory-loadout-panel"
                onClick={() => setActiveCode(g.code)}
                className={`min-h-[44px] border px-4 py-2 font-mono text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'border-signal bg-signal text-void font-semibold'
                    : 'border-grid bg-void text-ink-secondary hover:border-sage hover:text-ink-primary'
                }`}
              >
                <span className={active ? 'text-void/75 mr-1.5' : 'text-ink-muted mr-1.5'}>
                  {g.index}
                </span>
                {g.category.split(' ')[0]}
              </button>
            );
          })}
        </div>

        {/* Wide Horizontal Loadout Ledger */}
        <AnimatePresence mode="wait">
          <m.div
            key={activeCode}
            id="armory-loadout-panel"
            role="tabpanel"
            aria-labelledby={`armory-tab-${activeCode}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="border-t border-grid divide-y divide-grid"
          >
            {visibleGroups.map((group) => (
              <div
                key={group.code}
                className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-start"
              >
                {/* Bay Identity */}
                <div className="lg:col-span-3 space-y-1">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
                    {group.code} // BAY {group.index}
                  </p>
                  <h3 className="font-display text-2xl font-bold uppercase text-ink-primary">
                    {group.category}
                  </h3>
                </div>

                {/* Skill rows with direct linked mission badges */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-9">
                  {group.skills.map((skill) => {
                    const linked = PROJECTS.filter((p) => skill.projects.includes(p.id));
                    return (
                      <div
                        key={skill.name}
                        className="flex flex-col justify-between gap-2 border border-grid bg-void px-4 py-3.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display text-lg font-bold tracking-wide text-ink-primary uppercase">
                            {skill.name}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.1em] text-sage uppercase">
                            {linked.length > 0 ? `${linked.length} LINKED` : 'CORE'}
                          </span>
                        </div>

                        {linked.length > 0 && (
                          <div className="flex flex-wrap gap-x-3 gap-y-1 border-t border-grid/70 pt-2">
                            {linked.map((proj) => (
                              <Link
                                key={proj.id}
                                href={`/work/${proj.slug}`}
                                className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.06em] text-ink-secondary hover:text-signal transition-colors"
                              >
                                <span>{proj.title}</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </m.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
