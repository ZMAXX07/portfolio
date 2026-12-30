import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowUpRight } from 'lucide-react';
import { SKILL_GROUPS } from '../data/skills';
import { PROJECTS } from '../data/projects';
import { SectionHeader } from '../components/ui/SectionHeader';

export function CapabilitiesSection() {
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  const matchedProjects = useMemo(() => {
    if (!selectedSkill) return [];
    const found = SKILL_GROUPS.flatMap((g) => g.skills).find((s) => s.name === selectedSkill);
    if (!found) return [];
    return PROJECTS.filter((p) => found.projects.includes(p.id));
  }, [selectedSkill]);

  const toggleSkill = (name: string) => {
    setSelectedSkill((prev) => (prev === name ? null : name));
  };

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative border-t border-grid bg-void py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <SectionHeader
          index="04"
          label="Technical Capabilities"
          title="Stack Architecture"
          headingId="capabilities-heading"
          aside="Select a skill to trace verified systems"
        />

        {/* Drafted matrix rows */}
        <div className="border-t border-grid">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.index}
              className="reveal-up grid grid-cols-1 gap-5 border-b border-grid py-7 md:grid-cols-12 md:items-start md:gap-8"
            >
              <div className="flex items-baseline gap-3 md:col-span-3">
                <span className="font-mono text-xs text-signal font-tabular">{group.index}</span>
                <h3 className="font-mono text-xs font-medium tracking-[0.12em] text-ink-primary uppercase">
                  {group.category}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2 md:col-span-9">
                {group.skills.map((skill) => {
                  const isActive = selectedSkill === skill.name;
                  const hasLinks = skill.projects.length > 0;
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => toggleSkill(skill.name)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[38px] items-center gap-2 border px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'border-signal bg-signal text-void font-semibold'
                          : selectedSkill
                            ? 'border-grid/70 bg-void text-ink-muted hover:border-ink-secondary hover:text-ink-primary'
                            : 'border-grid bg-surface text-ink-secondary hover:border-sage hover:text-ink-primary'
                      }`}
                    >
                      <span>{skill.name}</span>
                      {hasLinks && (
                        <span
                          className={`text-[10px] font-tabular ${
                            isActive ? 'text-void/80' : 'text-sage'
                          }`}
                        >
                          {skill.projects.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive cross-reference bar */}
        <div
          className="mt-6 flex min-h-[60px] flex-col justify-center gap-3 border border-grid bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          aria-live="polite"
        >
          {!selectedSkill ? (
            <p className="font-mono text-xs text-ink-muted">
              <span className="text-sage">TIP:</span> Click any capability above to inspect the featured projects using it.
            </p>
          ) : matchedProjects.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="text-ink-muted uppercase">
                  <span className="text-signal">{selectedSkill}</span> used in:
                </span>
                {matchedProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/work/${proj.slug}`}
                    className="inline-flex items-center gap-1 border border-sage/60 bg-void px-2.5 py-1 text-sage hover:border-signal hover:text-signal transition-colors"
                  >
                    <span>{proj.title}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="self-start font-mono text-[11px] tracking-[0.1em] text-ink-muted hover:text-ink-primary uppercase cursor-pointer sm:self-auto"
              >
                Clear
              </button>
            </>
          ) : (
            <>
              <p className="font-mono text-xs text-ink-secondary">
                <span className="text-signal">{selectedSkill}</span> — Core skill listed across general engineering workflow (no featured case study mapped yet).
              </p>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="self-start font-mono text-[11px] tracking-[0.1em] text-ink-muted hover:text-ink-primary uppercase cursor-pointer sm:self-auto"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
