interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  headingId: string;
  aside?: string;
}

export function SectionHeader({ index, label, title, headingId, aside }: SectionHeaderProps) {
  return (
    <div className="mb-12 md:mb-16 lg:mb-20">
      <div className="reveal-rule mb-5 h-px w-full origin-left bg-grid" aria-hidden="true" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <p className="font-mono text-xs tracking-[0.12em] text-ink-muted uppercase font-tabular">
            <span className="text-signal">{index}</span>
            <span className="mx-2 text-grid">/</span>
            <span>{label}</span>
          </p>
          <h2
            id={headingId}
            className="reveal-up font-display text-[clamp(1.875rem,4vw,3.5rem)] font-semibold leading-[1.03] tracking-[-0.025em] text-ink-primary uppercase"
          >
            {title}
          </h2>
        </div>

        {aside && (
          <p className="reveal-up font-mono text-[11px] tracking-[0.08em] text-ink-muted uppercase sm:text-right">
            {aside}
          </p>
        )}
      </div>
    </div>
  );
}
