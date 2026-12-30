import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Continuous atmospheric backdrop connecting LOC-01 through LOC-06 as one unbroken
 * camera journey through USV-01 Command Carrier.
 * Reuses the real lightweight Blender 5.0.0 WebP renders (loc01-approach.webp = 27 KB,
 * loc02-bridge.webp = 70 KB) with zero extra WebGL contexts or heavy GPU overhead.
 */
export function CinematicSequenceBackdrop() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const bgBridgeRef = useRef<HTMLImageElement>(null);
  const bgApproachRef = useRef<HTMLImageElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !wrapRef.current) return;

      // Subtle continuous camera dolly parallax across the real Blender interior render
      if (bgBridgeRef.current) {
        gsap.fromTo(
          bgBridgeRef.current,
          { scale: 1.06, yPercent: -4, opacity: 0.34 },
          {
            scale: 1.18,
            yPercent: 6,
            opacity: 0.24,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.8,
            },
          }
        );
      }

      // Soft orbital carrier glimpse fading out as the visitor descends into interior decks
      if (bgApproachRef.current) {
        gsap.fromTo(
          bgApproachRef.current,
          { opacity: 0.26, scale: 1.0 },
          {
            opacity: 0.0,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: '35% top',
              scrub: 0.6,
            },
          }
        );
      }

      // Continuous vertical brass-amber sequence timeline line on the left margin
      if (railRef.current) {
        gsap.fromTo(
          railRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.2,
            },
          }
        );
      }
    },
    { scope: wrapRef, dependencies: [reduced] }
  );

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      {/* Real Blender 5.0 Command Bridge interior breathing continuously behind every chapter */}
      <img
        ref={bgBridgeRef}
        src="/images/carrier/loc02-bridge.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center opacity-[0.26]"
        decoding="async"
      />

      {/* Real Blender 5.0 exterior orbital approach dissolving out as you enter deeper decks */}
      <img
        ref={bgApproachRef}
        src="/images/carrier/loc01-approach.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center opacity-[0.18]"
        decoding="async"
      />

      {/* Deep graphite filmic scrim preserving >12:1 text contrast while letting hull depth breathe */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#101315]/78 via-[#101315]/82 to-[#101315]/90" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,transparent_0%,rgba(16,19,21,0.72)_80%)]" />

      {/* Subtle continuous left-edge film sequence spine (lg+) */}
      <div className="fixed inset-y-0 left-3 hidden w-px bg-grid/45 lg:block xl:left-5">
        <div
          ref={railRef}
          className="h-full w-full origin-top bg-signal/80"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>
    </div>
  );
}
