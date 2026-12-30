import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Subtle desktop fine-pointer crosshair ring driven via gsap.quickTo
 * (zero React state updates during pointermove).
 */
export function CustomCursor() {
  const isFine = useMediaQuery('(pointer: fine)');
  const reduced = useReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFine || reduced || !ringRef.current || !dotRef.current) return;

    const ring = ringRef.current;
    const dot = dotRef.current;

    const xRing = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });
    const xDot = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (e: PointerEvent) => {
      ring.style.opacity = '1';
      dot.style.opacity = '1';
      xRing(e.clientX);
      yRing(e.clientY);
      xDot(e.clientX);
      yDot(e.clientY);
    };

    const onOver = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, [role="button"], input, kbd');
      ring.dataset.active = interactive ? 'true' : 'false';
    };

    const onLeave = () => {
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isFine, reduced]);

  if (!isFine || reduced) return null;

  return (
    <>
      <div
        ref={ringRef}
        data-active="false"
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[80] -ml-4 -mt-4 h-8 w-8 border border-ink-primary/45 opacity-0 transition-[width,height,margin,border-color,opacity] duration-200 data-[active=true]:-ml-6 data-[active=true]:-mt-6 data-[active=true]:h-12 data-[active=true]:w-12 data-[active=true]:border-signal"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[80] -ml-[2px] -mt-[2px] h-1 w-1 bg-signal opacity-0 transition-opacity duration-200"
      />
    </>
  );
}
