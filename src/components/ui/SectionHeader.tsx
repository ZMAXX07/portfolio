interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  headingId: string;
  aside?: string;
}

export function SectionHeader({ index, label, title, headingId, aside }: SectionHeaderProps) {
  return (
    <div className="mb-12 md:mb-16">
      {/* Architectural bulkhead divider with notched Signal Orange lead tab */}
      <div className="relative mb-6 flex items-center" aria-hidden="true">
        <span className="h-[3px] w-10 shrink-0 bg-signal" />
        <div className="reveal-rule h-px flex-1 origin-left bg-grid" />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <p className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase font-tabular">
            <span className="text-signal">SEC-{index}</span>
            <span className="text-grid">//</span>
            <span className="text-sage">{label}</span>
          </p>
          <h2
            id={headingId}
            className="reveal-up font-display text-[clamp(2rem,4.4vw,3.75rem)] font-bold leading-[1] tracking-[-0.03em] text-ink-primary uppercase"
          >
            {title}
          </h2>
        </div>

        {aside && (
          <p className="reveal-up border border-grid bg-surface px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] text-ink-secondary uppercase sm:text-right">
            {aside}
          </p>
        )}
      </div>
    </div>
  );
}
