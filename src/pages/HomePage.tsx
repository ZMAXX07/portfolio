import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SectionIndex } from '../components/layout/SectionIndex';
import { HeroSection } from '../sections/HeroSection';
import { StatementSection } from '../sections/StatementSection';
import { AboutSection } from '../sections/AboutSection';
import { WorkSection } from '../sections/WorkSection';
import { CapabilitiesSection } from '../sections/CapabilitiesSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { CredentialsSection } from '../sections/CredentialsSection';
import { ContactSection } from '../sections/ContactSection';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HomePageProps {
  onExploreChange?: (exploring: boolean) => void;
}

export function HomePage({ onExploreChange }: HomePageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    document.title = 'Aslam Hussain — Software Developer & AI/ML Engineer';
  }, []);

  useGSAP(
    () => {
      if (reduced) return;

      gsap.utils.toArray<HTMLElement>('.reveal-rule').forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: rule,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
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
      <SectionIndex />
      <HeroSection onExploreChange={onExploreChange} />
      <StatementSection />
      <AboutSection />
      <WorkSection />
      <CapabilitiesSection />
      <ExperienceSection />
      <CredentialsSection />
      <ContactSection />
    </div>
  );
}
