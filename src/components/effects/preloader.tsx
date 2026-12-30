'use client';

import { useRef, useState } from 'react';
import { LineField } from '@/src/components/effects/line-field';
import { useI18n } from '@/src/components/i18n-provider';
import { markAppReady } from '@/src/hooks/use-app-ready';
import { gsap, useGSAP } from '@/src/lib/motion';

// A abertura só roda no primeiro carregamento; ao trocar de idioma a página entra direto
let hasPlayed = false;

// Faixas laranja que atravessam a tela na saída
const SHUTTERS = 5;

// Abertura da página: o nome em contorno se enche de laranja conforme o contador sobe.
// No fim, faixas laranja cobrem a tela de baixo para cima e saem pelo topo, mostrando o hero.
export function Preloader() {
  const { dictionary, locale } = useI18n();
  const [isDone, setIsDone] = useState(hasPlayed);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;

      if (hasPlayed || !root) {
        markAppReady();
        return;
      }

      const finish = () => {
        hasPlayed = true;
        markAppReady();
      };

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finish();
        setIsDone(true);
        return;
      }

      // Segura a página parada enquanto a abertura está na frente
      const block = (event: Event) => event.preventDefault();
      root.addEventListener('wheel', block, { passive: false });
      root.addEventListener('touchmove', block, { passive: false });

      const progress = { value: 0 };
      const loading = { duration: 1.5, ease: 'power2.inOut' };

      gsap
        .timeline({ onComplete: () => setIsDone(true) })
        .to(progress, {
          ...loading,
          value: 100,
          onUpdate: () => {
            if (counterRef.current) {
              counterRef.current.textContent = String(Math.round(progress.value)).padStart(3, '0');
            }
          },
        })
        .to('[data-preloader-fill]', { ...loading, clipPath: 'inset(0 0% 0 0)' }, 0)
        .to('[data-preloader-bar]', { ...loading, scaleX: 1 }, 0)
        // O conteúdo sai por cima enquanto as faixas sobem
        .to(
          '[data-preloader-item]',
          { yPercent: -115, duration: 0.55, ease: 'power3.in', stagger: 0.05 },
          '+=0.2'
        )
        .to(
          '[data-preloader-shutter]',
          { scaleY: 1, duration: 0.55, ease: 'power3.inOut', stagger: 0.06 },
          '<0.1'
        )
        // Com a tela coberta, o fundo sai e o hero começa a entrar por baixo das faixas
        .set('[data-preloader-base]', { autoAlpha: 0 })
        .set('[data-preloader-shutter]', { transformOrigin: '50% 0%' })
        .add(finish)
        .to('[data-preloader-shutter]', {
          scaleY: 0,
          duration: 0.7,
          ease: 'expo.inOut',
          stagger: 0.06,
        });

      return () => {
        root.removeEventListener('wheel', block);
        root.removeEventListener('touchmove', block);
      };
    },
    { scope: rootRef }
  );

  if (isDone) return null;

  const nameWords = dictionary.common.siteName.split(' ');
  const name = nameWords.map((word) => (
    <span key={word} className="block md:inline-block md:not-last:mr-[0.22em]">
      {word}
    </span>
  ));

  return (
    <div ref={rootRef} aria-hidden="true" data-lenis-prevent className="fixed inset-0 z-[200]">
      <div
        data-preloader-base
        className="absolute inset-0 flex flex-col justify-between bg-background p-(--pad) text-foreground"
      >
        <LineField className="absolute inset-0" />

        <div className="label relative flex justify-between gap-6 overflow-hidden">
          <span data-preloader-item className="block">
            {dictionary.common.siteName}
            <span className="text-primary-text">.</span>
          </span>
          <span data-preloader-item className="block text-right text-muted-foreground">
            {locale}
          </span>
        </div>

        {/* O nome sobe de dentro da máscara; a camada laranja é revelada da esquerda para a direita */}
        <div className="relative overflow-hidden">
          <p
            data-preloader-item
            className="preloader-name display relative mx-auto w-fit text-center text-[14.5vw] leading-[0.9] select-none md:text-[10.6vw] md:whitespace-nowrap"
          >
            <span className="outline-text block">{name}</span>
            <span
              data-preloader-fill
              className="absolute inset-0 block text-primary"
              style={{ clipPath: 'inset(0 100% 0 0)' }}
            >
              {name}
            </span>
          </p>
        </div>

        <div className="relative">
          <div className="flex items-end justify-between gap-6 overflow-hidden">
            <span data-preloader-item className="label block pb-1 text-muted-foreground">
              {dictionary.hero.role}
            </span>
            <span
              data-preloader-item
              className="display flex items-start text-[clamp(3.5rem,9vw,8rem)] leading-[0.82] tabular-nums"
            >
              <span ref={counterRef}>000</span>
              <span className="label mt-1 ml-2 text-primary-text">%</span>
            </span>
          </div>
          <div className="mt-5 h-px bg-foreground/20">
            <span
              data-preloader-bar
              className="block h-full origin-left bg-primary"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 flex">
        {Array.from({ length: SHUTTERS }, (_, index) => (
          <span
            key={index}
            data-preloader-shutter
            // A sombra de 1px cobre a emenda entre uma faixa e outra
            className="flex-1 origin-bottom bg-primary shadow-[1px_0_0_var(--primary)]"
            style={{ transform: 'scaleY(0)' }}
          />
        ))}
      </div>
    </div>
  );
}
