import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { HeroSection } from '../sections/HeroSection';
import { AboutSection } from '../sections/AboutSection';
import { WorkSection } from '../sections/WorkSection';
import { CapabilitiesSection } from '../sections/CapabilitiesSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { ContactSection } from '../sections/ContactSection';
import { SectionIndex } from '../components/layout/SectionIndex';
import { SceneTransitionBand } from '../components/layout/SceneTransitionBand';
import { scrollState } from '../lib/sceneState';

import { scrollToTarget } from '../lib/scroll';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HomePageProps {
  exploreSignal?: number;
  onExploreChange?: (exploring: boolean) => void;
}

export function HomePage({ exploreSignal = 0, onExploreChange }: HomePageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRailRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    document.title = 'Aslam Hussain — Developer | Software Developer & AI/ML Engineer';
  }, []);

  // Support direct hash URLs (/#about, /#work, /#contact) & browser Back/Forward
  // (#bridge is handled directly by HeroSection to re-enter the spaceship interior)
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (hash === '#bridge') return;
      if (hash && hash !== '#top') {
        scrollToTarget(hash, true, false);
      } else if (!hash) {
        scrollToTarget(0, true, false);
      }
    };
    if (window.location.hash && window.location.hash !== '#bridge') {
      const id = window.setTimeout(syncHash, 100);
      window.addEventListener('popstate', syncHash);
      return () => {
        window.clearTimeout(id);
        window.removeEventListener('popstate', syncHash);
      };
    }
    window.addEventListener('popstate', syncHash);
    return () => window.removeEventListener('popstate', syncHash);
  }, []);

  // Feed continuous mouse parallax into the persistent 3D camera engine
  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced]);

  useGSAP(
    () => {
      // Continuously drive scrollState.pageProgress (0 -> 1) for the live 3D Blender camera!
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollState.pageProgress = self.progress;
          if (progressRailRef.current) {
            progressRailRef.current.style.transform = `scaleY(${self.progress})`;
          }
        },
      });

      if (reduced) return;

      // Razor-sharp Valorant clip-path heading wipes
      gsap.utils.toArray<HTMLElement>('.val-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, clipPath: 'inset(0 0 100% 0)', opacity: 0 },
          {
            y: 0,
            clipPath: 'inset(0 0 0% 0)',
            opacity: 1,
            duration: 0.78,
            ease: 'power4.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.cine-rule').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('.cine-band') ?? el,
              start: 'top 90%',
              end: 'top 40%',
              scrub: 0.35,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [reduced] }
  );

  return (
    <div ref={rootRef} className="relative bg-transparent">
      {/* Subtle fixed Valorant crimson left-edge scroll sequence rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-3 z-30 hidden w-[2px] bg-grid/45 lg:block xl:left-5"
      >
        <div
          ref={progressRailRef}
          className="h-full w-full origin-top bg-signal"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>

      <SectionIndex />

      <div className="relative z-10">
        <HeroSection exploreSignal={exploreSignal} onExploreChange={onExploreChange} />

        <SceneTransitionBand
          fromCode="01"
          toCode="02"
          chapterTitle="Developer Profile"
          caption="Crew dossier — background, portrait & academic record"
        />
        <AboutSection />

        <SceneTransitionBand
          fromCode="02"
          toCode="03"
          chapterTitle="Technology Armory"
          caption="Engineering bays — languages, AI systems & runtime stack"
        />
        <CapabilitiesSection />

        <SceneTransitionBand
          fromCode="03"
          toCode="04"
          chapterTitle="Mission Hangar"
          caption="Descending to maintenance bay — seven engineering missions"
        />
        <WorkSection />

        <SceneTransitionBand
          fromCode="04"
          toCode="05"
          chapterTitle="Service Record"
          caption="Verified academic timeline, internship & credentials"
        />
        <ExperienceSection />

        <SceneTransitionBand
          fromCode="05"
          toCode="06"
          chapterTitle="Communications Deck"
          caption="Direct relay — email, GitHub & LinkedIn channels"
        />
        <ContactSection />
      </div>
    </div>
  );
}
