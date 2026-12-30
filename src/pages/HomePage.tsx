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

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HomePageProps {
  exploreSignal?: number;
  onExploreChange?: (exploring: boolean) => void;
}

export function HomePage({ exploreSignal = 0, onExploreChange }: HomePageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    document.title = 'Aslam Hussain — Player 01 | Software Developer & AI/ML Engineer';
  }, []);

  useGSAP(
    () => {
      if (reduced) return;

      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 18,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [reduced] }
  );

  return (
    <div ref={rootRef}>
      <HeroSection exploreSignal={exploreSignal} onExploreChange={onExploreChange} />
      <AboutSection />
      <WorkSection />
      <CapabilitiesSection />
      <ExperienceSection />
      <ContactSection />
    </div>
  );
}
