'use client';

import { Header } from '@/src/components/header';
import { Footer } from '@/src/components/footer';
import { AiAssistant } from '@/src/components/ai-assistant';
import { PointerRing } from '@/src/components/effects/pointer-ring';
import { Preloader } from '@/src/components/effects/preloader';
import {
  HeroSection,
  AboutSection,
  TechnologiesSection,
  ProjectsSection,
  ExperienceSection,
  ContactSection,
} from '@/src/sections';
import { usePointerEffects } from '@/src/hooks/use-pointer-effects';
import { useReveal } from '@/src/hooks/use-reveal';
import { useSmoothScroll } from '@/src/hooks/use-smooth-scroll';
import type { GithubRepo } from '@/src/lib/github-repos';

type PortfolioPageProps = {
  repos: GithubRepo[];
};

export function PortfolioPage({ repos }: PortfolioPageProps) {
  useSmoothScroll();
  useReveal();
  usePointerEffects();

  return (
    <main className="min-h-screen">
      <Preloader />
      <PointerRing />
      <Header />
      <HeroSection />
      {/* O hero fica preso atrás e este bloco sobe por cima dele.
          As faixas de linhas dos títulos vão de ponta a ponta; o clip evita scroll lateral. */}
      <div className="relative z-10 overflow-x-clip bg-background">
        <AboutSection />
        <TechnologiesSection />
        <ExperienceSection />
        <ProjectsSection repos={repos} />
        <ContactSection />
        <Footer />
      </div>
      <AiAssistant repos={repos} />
    </main>
  );
}
