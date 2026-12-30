import type { CSSProperties } from 'react';
import { LineField } from '@/src/components/effects/line-field';

type SectionHeadProps = {
  before: string;
  accent: string;
  className?: string;
};

const order = (index: number) => ({ '--i': index }) as CSSProperties;

// Título das seções: cada parte surge atrás de uma barra laranja que passa varrendo.
// As linhas animadas ficam só nesta faixa, de ponta a ponta da tela, e somem antes do
// conteúdo começar, para nunca passarem por trás de texto de leitura.
export function SectionHead({ before, accent, className = '' }: SectionHeadProps) {
  return (
    <header className={`relative isolate mb-[clamp(2.5rem,6vw,5rem)] ${className}`}>
      <div
        aria-hidden="true"
        className="absolute -top-[clamp(5rem,11vw,10rem)] -bottom-8 left-1/2 -z-10 w-screen -translate-x-1/2 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_62%,transparent)]"
      >
        <LineField />
      </div>
      <h2 data-reveal="wipe" className="display text-[clamp(2.4rem,7.6vw,7rem)]">
        <span className="wipe" style={order(0)}>
          <span>{before}</span>
        </span>{' '}
        <span className="wipe" style={order(1)}>
          <span className="text-primary-text">{accent}</span>
        </span>
      </h2>
    </header>
  );
}
