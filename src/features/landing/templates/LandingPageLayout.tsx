import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroSection } from '@/features/landing/organisms/HeroSection';
import { HowItWorksSection } from '@/features/landing/organisms/HowItWorksSection';
import { LandingFooter } from '@/features/landing/organisms/LandingFooter';
import { LandingNavbar } from '@/features/landing/organisms/LandingNavbar';
import { PresetsShowcaseSection } from '@/features/landing/organisms/PresetsShowcaseSection';
import { ValuePropsSection } from '@/features/landing/organisms/ValuePropsSection';
import { WhyItMattersSection } from '@/features/landing/organisms/WhyItMattersSection';

gsap.registerPlugin(ScrollTrigger);

interface LandingPageLayoutProps {
  onOpenSandbox: () => void;
  onSelectPreset: (presetId: string) => void;
}

export function LandingPageLayout({
  onOpenSandbox,
  onSelectPreset,
}: LandingPageLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('[data-scroll-section]');
      sections.forEach((section) => {
        gsap.from(section, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      <LandingNavbar onOpenSandbox={onOpenSandbox} />
      <main className="relative z-10 bg-[var(--bg-canvas)] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <HeroSection onOpenSandbox={onOpenSandbox} />
        <div data-scroll-section>
          <WhyItMattersSection onOpenSandbox={onOpenSandbox} />
        </div>
        <div data-scroll-section>
          <ValuePropsSection />
        </div>
        <div data-scroll-section>
          <HowItWorksSection />
        </div>
        <div data-scroll-section>
          <PresetsShowcaseSection onSelectPreset={onSelectPreset} />
        </div>
      </main>
      <LandingFooter
        onOpenSandbox={onOpenSandbox}
        onSelectPreset={onSelectPreset}
      />
    </div>
  );
}
