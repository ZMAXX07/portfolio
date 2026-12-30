import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * USV-01 Command Carrier Tactical Pointer:
 * - Desktop (pointer: fine): Zero-lag precision diamond reticle + 4 machined corner brackets
 *   that rotate & lock onto interactive buttons/consoles (#7EC8D9 idle -> #FF4655 target lock)
 *   and kick sharply on click. Driven entirely by gsap.quickTo (zero React re-renders).
 * - Touch (pointer: coarse): Brief tactical corner-lock tap pulse under every touch point.
 */
export function CustomCursor() {
  const isFine = useMediaQuery('(pointer: fine)');
  const reduced = useReducedMotion();
  const reticleRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const touchLayerRef = useRef<HTMLDivElement>(null);

  // Desktop precision tactical reticle
  useEffect(() => {
    if (!isFine || reduced || !reticleRef.current || !coreRef.current) return;

    const reticle = reticleRef.current;
    const core = coreRef.current;

    const xReticle = gsap.quickTo(reticle, 'x', { duration: 0.16, ease: 'power3.out' });
    const yReticle = gsap.quickTo(reticle, 'y', { duration: 0.16, ease: 'power3.out' });
    const xCore = gsap.quickTo(core, 'x', { duration: 0.03, ease: 'none' });
    const yCore = gsap.quickTo(core, 'y', { duration: 0.03, ease: 'none' });

    const onMove = (e: PointerEvent) => {
      reticle.style.opacity = '1';
      core.style.opacity = '1';
      xReticle(e.clientX);
      yReticle(e.clientY);
      xCore(e.clientX);
      yCore(e.clientY);
    };

    const onOver = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const isText = Boolean(target?.closest('input[type="text"], input[type="email"], textarea, [contenteditable="true"]'));
      const interactive = Boolean(target?.closest('a, button, [role="button"], input, kbd, summary'));
      reticle.dataset.active = interactive ? 'true' : 'false';
      reticle.dataset.text = isText ? 'true' : 'false';
      core.dataset.active = interactive ? 'true' : 'false';
      core.dataset.text = isText ? 'true' : 'false';
    };

    const onDown = () => {
      reticle.dataset.down = 'true';
    };
    const onUp = () => {
      reticle.dataset.down = 'false';
    };

    const onLeave = () => {
      reticle.style.opacity = '0';
      core.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isFine, reduced]);

  // Mobile / touchscreen tactical tap-lock pulse (pure Web Animations API, zero React state)
  useEffect(() => {
    if (isFine || reduced || !touchLayerRef.current) return;
    const layer = touchLayerRef.current;

    const onTouch = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest('a, button, [role="button"], input'));

      const pulse = document.createElement('span');
      pulse.className = interactive ? 'touch-lock touch-lock--signal' : 'touch-lock';
      pulse.style.left = `${e.clientX}px`;
      pulse.style.top = `${e.clientY}px`;
      layer.appendChild(pulse);

      pulse.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.45) rotate(45deg)', opacity: 0.95 },
          { transform: 'translate(-50%, -50%) scale(1.35) rotate(45deg)', opacity: 0 },
        ],
        { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      ).onfinish = () => pulse.remove();
    };

    window.addEventListener('pointerdown', onTouch, { passive: true });
    return () => window.removeEventListener('pointerdown', onTouch);
  }, [isFine, reduced]);

  if (reduced) return null;

  if (!isFine) {
    return (
      <div
        ref={touchLayerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
      />
    );
  }

  return (
    <>
      {/* Outer 4-Corner Tactical Bracket Reticle */}
      <div
        ref={reticleRef}
        data-active="false"
        data-down="false"
        data-text="false"
        aria-hidden="true"
        className="carrier-reticle pointer-events-none fixed top-0 left-0 z-[90] opacity-0"
      >
        <span className="carrier-reticle__tl" />
        <span className="carrier-reticle__tr" />
        <span className="carrier-reticle__bl" />
        <span className="carrier-reticle__br" />
      </div>

      {/* Zero-lag Center Targeting Diamond */}
      <div
        ref={coreRef}
        data-active="false"
        data-text="false"
        aria-hidden="true"
        className="carrier-core pointer-events-none fixed top-0 left-0 z-[91] opacity-0"
      />
    </>
  );
}
