'use client';

import { useEffect } from 'react';
import { FINE_POINTER_QUERY, gsap } from '@/src/lib/motion';

const DEFAULT_PULL = 0.35;

// Elementos com data-magnetic são puxados na direção do cursor e voltam com um elástico.
// Um único listener cuida de todos, inclusive dos que entram na página depois.
export function usePointerEffects() {
  useEffect(() => {
    if (!window.matchMedia(FINE_POINTER_QUERY).matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let active: HTMLElement | null = null;

    const release = () => {
      if (!active) return;
      gsap.to(active, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true });
      active = null;
    };

    const onMove = (event: PointerEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-magnetic]')
          : null;

      if (active && active !== target) release();
      if (!target) return;
      active = target;

      // O retângulo já inclui o deslocamento atual, que é descontado para achar o centro real
      const rect = target.getBoundingClientRect();
      const centerX = rect.left - Number(gsap.getProperty(target, 'x')) + rect.width / 2;
      const centerY = rect.top - Number(gsap.getProperty(target, 'y')) + rect.height / 2;
      const pull = Number(target.dataset.magnetic) || DEFAULT_PULL;

      gsap.to(target, {
        x: (event.clientX - centerX) * pull,
        y: (event.clientY - centerY) * pull,
        duration: 0.4,
        ease: 'power3.out',
        overwrite: true,
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', release);
    };
  }, []);
}
