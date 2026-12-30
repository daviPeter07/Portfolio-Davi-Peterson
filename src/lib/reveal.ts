import type { CSSProperties } from 'react';

// Atraso em cascata para elementos com data-reveal que entram juntos na tela
export function revealDelay(index: number, stepMs = 80): CSSProperties {
  return { '--reveal-delay': `${index * stepMs}ms` } as CSSProperties;
}
