import { useEffect, useState } from 'react';
import { SECTION_INDEX_ITEMS } from '../../data/profile';
import { scrollToTarget } from '../../lib/scroll';

export function SectionIndex() {
  const [active, setActive] = useState<string>('top');

  useEffect(() => {
    const sections = SECTION_INDEX_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <aside
      aria-label="Sector indicator rail"
      className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 xl:flex"
    >
      {SECTION_INDEX_ITEMS.map((item) => {
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToTarget(`#${item.id}`)}
            aria-label={`Jump to ${item.label}`}
            aria-current={isActive ? 'true' : undefined}
            className="group flex items-center gap-2.5 py-0.5 cursor-pointer"
          >
            <span
              className={`font-mono text-[10px] tracking-[0.12em] uppercase transition-all duration-200 ${
                isActive
                  ? 'opacity-100 text-signal translate-x-0'
                  : 'opacity-0 text-ink-muted translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
              }`}
            >
              {item.label}
            </span>
            <span
              className={`block h-[2px] transition-all duration-300 ${
                isActive
                  ? 'w-7 bg-signal'
                  : 'w-3 bg-ink-dim group-hover:w-5 group-hover:bg-ink-secondary'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
