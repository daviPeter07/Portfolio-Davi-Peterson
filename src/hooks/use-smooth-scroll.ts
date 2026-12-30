'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/src/lib/motion';
import { setLenis } from '@/src/lib/scroll';

// Áreas com rolagem própria (chat, menus e diálogos) continuam com o scroll nativo
const NATIVE_SCROLL = '[data-lenis-prevent], [role="dialog"], [role="listbox"]';

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      prevent: (node) => node.closest(NATIVE_SCROLL) !== null,
    });
    setLenis(lenis);

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
}
