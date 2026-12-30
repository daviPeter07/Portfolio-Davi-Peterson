import type Lenis from 'lenis';

let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

export function getLenis() {
  return lenis;
}

type ScrollOptions = { immediate?: boolean };

// Rola até uma seção (pelo id) ou um elemento, com o scroll suave quando ele está ativo
export function scrollToTarget(target: string | HTMLElement | number, options: ScrollOptions = {}) {
  const destination = typeof target === 'string' ? document.getElementById(target) : target;
  if (destination === null) return;

  if (lenis) {
    lenis.scrollTo(destination, { immediate: options.immediate, duration: 1.4 });
    return;
  }

  const behavior = options.immediate ? 'auto' : 'smooth';
  if (typeof destination === 'number') {
    window.scrollTo({ top: destination, behavior });
  } else {
    destination.scrollIntoView({ behavior });
  }
}
