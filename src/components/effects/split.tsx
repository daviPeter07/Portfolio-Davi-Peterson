import { Fragment, type CSSProperties } from 'react';

type SplitProps = {
  text: string;
  // "char" lê letra por letra em leitores de tela: use com aria-label no elemento pai
  by?: 'word' | 'char';
  // Posição inicial na cascata, para continuar a contagem de um trecho anterior
  start?: number;
};

const order = (index: number) => ({ '--i': index }) as CSSProperties;

// Divide o texto em palavras ou letras que sobem de dentro de uma máscara.
// A animação é disparada pelo pai: data-reveal="split" ou data-hero="split".
export function Split({ text, by = 'word', start = 0 }: SplitProps) {
  const words = text.split(' ');
  let position = start;

  return (
    <>
      {words.map((word, wordIndex) => (
        <Fragment key={`${word}-${wordIndex}`}>
          {by === 'word' ? (
            <span className="split-mask">
              <span className="split-item" style={order(position++)}>
                {word}
              </span>
            </span>
          ) : (
            <span aria-hidden="true" className="inline-block whitespace-nowrap">
              {[...word].map((char, charIndex) => (
                <span key={charIndex} className="split-mask">
                  <span data-char className="split-item" style={order(position++)}>
                    {char}
                  </span>
                </span>
              ))}
            </span>
          )}
          {wordIndex < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}
