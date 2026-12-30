import { ArrowRight } from 'lucide-react';
import type { FlowNode } from '../../data/projects';

interface ArchitectureFlowProps {
  nodes: FlowNode[];
}

export function ArchitectureFlow({ nodes }: ArchitectureFlowProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
      {nodes.map((node, i) => {
        const borderClass =
          node.accent === 'signal'
            ? 'border-signal'
            : node.accent === 'sage'
              ? 'border-sage'
              : 'border-grid';
        const subClass =
          node.accent === 'signal'
            ? 'text-signal-hi'
            : node.accent === 'sage'
              ? 'text-sage'
              : 'text-ink-muted';

        return (
          <div key={node.label} className="flex flex-1 items-center md:flex-row flex-col">
            <div
              className={`w-full flex-1 border ${borderClass} bg-surface px-4 py-4 flex flex-col justify-between gap-2`}
            >
              <span className="font-mono text-[10px] tracking-[0.12em] text-ink-muted font-tabular">
                0{i + 1}
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-ink-primary">{node.label}</p>
                {node.sub && (
                  <p className={`mt-1 font-mono text-[10px] tracking-[0.08em] uppercase ${subClass}`}>
                    {node.sub}
                  </p>
                )}
              </div>
            </div>

            {i < nodes.length - 1 && (
              <div
                className="flex shrink-0 items-center justify-center py-1 md:py-0 md:px-2 text-ink-muted"
                aria-hidden="true"
              >
                <ArrowRight className="h-3.5 w-3.5 rotate-90 md:rotate-0" strokeWidth={1.5} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
