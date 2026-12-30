import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;

/**
 * Mounts Lenis smooth scrolling strictly synced to GSAP's ticker
 * (single RAF loop — prevents jitter on scrubbed/pinned triggers).
 * Never enabled on touch-primary devices or when reduced motion is active.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {};

  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (isReduced || !isFinePointer) {
    return () => {};
  }

  const lenis = new Lenis({
    lerp: 0.095,
    smoothWheel: true,
    wheelMultiplier: 0.95,
  });

  activeLenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);

  const onTick = (time: number) => {
    lenis.raf(time * 1000);
  };
  tickerFn = onTick;

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (tickerFn) {
      gsap.ticker.remove(tickerFn);
      tickerFn = null;
    }
    lenis.destroy();
    activeLenis = null;
  };
}

/** Pause/resume smooth scrolling while fullscreen 3D exploration is active. */
export function setSmoothScrollPaused(paused: boolean): void {
  if (!activeLenis) return;
  if (paused) {
    activeLenis.stop();
  } else {
    activeLenis.start();
  }
}

export function scrollToTarget(target: string | number, immediate = false, updateHash = true): void {
  if (typeof window === 'undefined') return;
  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const instant = immediate || isReduced;

  if (updateHash) {
    if (typeof target === 'string' && target.startsWith('#')) {
      const nextHash = target === '#top' ? '' : target;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash || window.location.pathname);
      }
    } else if (target === 0 && window.location.hash) {
      window.history.pushState(null, '', window.location.pathname);
    }
  }

  if (activeLenis) {
    if (typeof target === 'number') {
      activeLenis.scrollTo(target, { immediate: instant });
    } else {
      const el = document.querySelector(target);
      if (el instanceof HTMLElement) {
        activeLenis.scrollTo(el, { offset: -20, immediate: instant });
      }
    }
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: instant ? 'auto' : 'smooth' });
  } else {
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
    }
  }
}
