'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import { ArrowDown, MapPin } from 'lucide-react';
import { LineField } from '@/src/components/effects/line-field';
import { Split } from '@/src/components/effects/split';
import { useI18n } from '@/src/components/i18n-provider';
import { ResumeDialog } from '@/src/components/resume-dialog';
import { experiences } from '@/src/constants/experiences';
import { sectionIds } from '@/src/constants/section-ids';
import { FINE_POINTER_QUERY, gsap, MOTION_QUERY, useGSAP } from '@/src/lib/motion';
import { scrollToTarget } from '@/src/lib/scroll';

const order = (index: number) => ({ '--i': index }) as CSSProperties;

// Alcance, em px, em que o cursor engrossa e levanta as letras do nome
const PROXIMITY_RADIUS = 240;

export function HeroSection() {
  const { dictionary } = useI18n();
  const [currentExperience] = experiences;
  const rootRef = useRef<HTMLElement>(null);
  const nameWords = dictionary.common.siteName.split(' ');

  // Ao rolar, as duas partes do nome se afastam, a foto cresce e o bloco apaga
  // enquanto a próxima seção sobe por cima
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERY, () => {
        const scrollTrigger = { start: 0, end: () => window.innerHeight, scrub: true };

        gsap.utils.toArray<HTMLElement>('[data-hero-word]').forEach((word, index) => {
          gsap.to(word, { xPercent: index % 2 === 0 ? -28 : 28, ease: 'none', scrollTrigger });
        });
        gsap.to('[data-hero-photo]', { scale: 1.18, ease: 'none', scrollTrigger });
        gsap.to('[data-hero-inner]', { opacity: 0.1, ease: 'none', scrollTrigger });
      });
    },
    { scope: rootRef }
  );

  // A foto e o nome se deslocam em sentidos opostos com o mouse, e as letras
  // próximas do cursor ganham peso e sobem (a fonte é variável)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia(FINE_POINTER_QUERY).matches) return;
    if (!window.matchMedia(MOTION_QUERY).matches) return;

    const depth = { duration: 0.9, ease: 'power3.out' };
    const photoX = gsap.quickTo('[data-hero-photo-drift]', 'x', depth);
    const photoY = gsap.quickTo('[data-hero-photo-drift]', 'y', depth);
    const nameX = gsap.quickTo('[data-hero-name]', 'x', depth);
    const nameY = gsap.quickTo('[data-hero-name]', 'y', depth);

    const chars = [...root.querySelectorAll<HTMLElement>('[data-char]')].map((el) => ({
      el,
      amount: 0,
    }));
    const pointer = { x: 0, y: 0, isInside: false };
    let isRunning = false;

    const tick = () => {
      let isSettled = true;

      for (const char of chars) {
        const rect = char.el.getBoundingClientRect();
        const distance = Math.hypot(
          pointer.x - (rect.left + rect.width / 2),
          pointer.y - (rect.top + rect.height / 2)
        );
        const target = pointer.isInside ? Math.max(1 - distance / PROXIMITY_RADIUS, 0) : 0;

        char.amount += (target - char.amount) * 0.14;
        if (Math.abs(target - char.amount) > 0.004) isSettled = false;

        char.el.style.fontVariationSettings = `'wdth' 100, 'wght' ${780 + char.amount * 120}`;
        char.el.style.translate = `0 ${char.amount * -0.07}em`;
      }

      if (isSettled && !pointer.isInside) {
        gsap.ticker.remove(tick);
        isRunning = false;
      }
    };

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.isInside = true;

      const offsetX = event.clientX / window.innerWidth - 0.5;
      const offsetY = event.clientY / window.innerHeight - 0.5;
      photoX(offsetX * 28);
      photoY(offsetY * 20);
      nameX(offsetX * -36);
      nameY(offsetY * -14);

      if (!isRunning) {
        isRunning = true;
        gsap.ticker.add(tick);
      }
    };
    const onLeave = () => {
      pointer.isInside = false;
      photoX(0);
      photoY(0);
      nameX(0);
      nameY(0);
    };

    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);

    return () => {
      gsap.ticker.remove(tick);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  let charOffset = 0;

  // O Google abre a página numa tela de celular muito alta e sem rolar. Sem o limite de altura
  // abaixo de lg, o hero ocupava essa tela inteira e escondia o resto do conteúdo
  return (
    <section
      id={sectionIds.home}
      ref={rootRef}
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background pt-20 pb-[clamp(1.25rem,3vh,2.25rem)] max-lg:min-h-[min(100svh,70rem)] tall:sticky tall:top-0 tall:h-svh"
    >
      <div data-hero-inner className="relative isolate flex min-h-0 flex-1 flex-col bg-background">
        <LineField className="absolute inset-0 -z-10" />
        {/* A foto, menor, fica acima do nome, com uma folga para os dois nunca se encostarem */}
        <div className="relative flex min-h-0 flex-1 flex-col items-center justify-end">
          <div
            data-hero-photo-drift
            className="relative z-10 h-[19rem] md:h-[min(50svh,30rem)] tall:h-auto tall:max-h-[min(54svh,32rem)] tall:min-h-0 tall:flex-1"
          >
            <div
              data-hero-photo
              className="hero-portrait relative aspect-4/5 h-full origin-bottom overflow-hidden"
            >
              <Image
                src="/davi-peterson.png"
                alt={dictionary.common.siteName}
                fill
                priority
                sizes="(min-width: 768px) 30rem, 17rem"
                className="object-cover"
              />
            </div>
          </div>

          <h1
            aria-label={dictionary.common.siteName}
            data-hero="split"
            data-hero-name
            className="hero-name pointer-events-none relative mt-5 w-full px-(--pad) md:mt-7"
          >
            {nameWords.map((word, index) => {
              const start = charOffset;
              charOffset += word.length;

              return (
                <span
                  key={word}
                  data-hero-word
                  className="block will-change-transform md:inline-block md:not-last:mr-[0.2em]"
                >
                  {/* O espaço não aparece na tela, mas separa nome e sobrenome para os buscadores */}
                  <Split text={word} by="char" start={start} />{' '}
                </span>
              );
            })}
          </h1>
        </div>

        <div className="shell mt-[clamp(1rem,2.5vh,1.75rem)] flex flex-wrap items-center justify-between gap-x-12 gap-y-5">
          <div>
            <p
              data-hero="fade"
              style={order(1)}
              className="font-display text-[clamp(1.4rem,2.4vw,2.1rem)] leading-tight font-bold tracking-tight"
            >
              {dictionary.hero.role}
            </p>

            {/* <p className="text-lg md:text-xl text-muted-foreground mb-3 short:mb-2 max-w-2xl mx-auto text-balance">
            {dictionary.hero.subtitle}
          </p> */}

            {/* <p className="text-sm text-muted-foreground mb-8 short:mb-4 text-balance">
            <MapPin className="inline h-4 w-4 mr-1.5 align-text-bottom" />
            {dictionary.hero.currentlyAt} {currentExperience.company}
          </p> */}
          </div>

          <div data-hero="fade" style={order(2)} className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-magnetic
              onClick={() => scrollToTarget(sectionIds.projects)}
              className="btn btn-primary"
            >
              {dictionary.hero.primaryCta}
              <ArrowDown aria-hidden="true" className="size-4" />
            </button>
            <ResumeDialog />
          </div>
        </div>
      </div>
    </section>
  );
}
