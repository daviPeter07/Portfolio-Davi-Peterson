'use client';

import { useEffect, useRef } from 'react';
import { FINE_POINTER_QUERY, gsap } from '@/src/lib/motion';

const INTERACTIVE =
  'a, button, summary, label, input, textarea, select, [role="button"], [role="combobox"], [data-magnetic], .fill-hover';

// Anel que acompanha o ponteiro bem de perto (o cursor do sistema continua visível).
// Serve para a pessoa não perder o cursor de vista e para avisar o que é clicável.
export function PointerRing() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || !window.matchMedia(FINE_POINTER_QUERY).matches) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = isReduced ? 0 : 0.16;
    const moveX = gsap.quickTo(ring, 'x', { duration, ease: 'power3.out' });
    const moveY = gsap.quickTo(ring, 'y', { duration, ease: 'power3.out' });
    let hasPosition = false;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      if (!hasPosition) {
        // Na primeira leitura o anel já nasce no lugar, sem atravessar a tela
        gsap.set(ring, { x: event.clientX, y: event.clientY });
        hasPosition = true;
      }
      moveX(event.clientX);
      moveY(event.clientY);

      const isOverInteractive =
        event.target instanceof Element && event.target.closest(INTERACTIVE) !== null;
      ring.dataset.visible = 'true';
      ring.dataset.state = isOverInteractive ? 'hover' : 'idle';
    };
    const onDown = () => {
      ring.dataset.pressed = 'true';
    };
    const onUp = () => {
      ring.dataset.pressed = 'false';
    };
    const onLeave = () => {
      ring.dataset.visible = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={ringRef} aria-hidden="true" className="pointer-ring">
      <span />
    </div>
  );
}
