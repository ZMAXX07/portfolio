interface SceneTransitionBandProps {
  fromCode: string;
  toCode: string;
  chapterTitle: string;
  caption: string;
}

/**
 * Slim widescreen cinema beat connecting consecutive carrier locations so scrolling
 * reads like a single continuous film sequence rather than stacked web boxes.
 */
export function SceneTransitionBand({
  fromCode,
  toCode,
  chapterTitle,
  caption,
}: SceneTransitionBandProps) {
  return (
    <div
      aria-hidden="true"
      className="cine-band relative z-10 border-t border-grid/60 bg-[#0F1923]/56 backdrop-blur-[2px]"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <div className="flex items-center gap-4 font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="h-2 w-2 bg-signal" />
          <span className="text-ink-muted">{fromCode}</span>
          <span className="relative h-[2px] w-16 overflow-hidden bg-grid sm:w-28">
            <span className="cine-rule absolute inset-0 origin-left bg-signal" />
          </span>
          <span className="font-semibold text-signal">{toCode}</span>
          <span className="hidden text-grid sm:inline">//</span>
          <span className="hidden text-ink-primary sm:inline">{chapterTitle}</span>
        </div>

        <p className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
          {caption}
        </p>
      </div>
    </div>
  );
}
