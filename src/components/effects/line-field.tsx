'use client';

import { useEffect, useRef } from 'react';

const ROW_GAP = 44; // distância entre as linhas, em px
const STEP = 22; // distância entre os pontos de cada linha
const POINTER_RADIUS = 210;
const POINTER_PUSH = 30;
const FALLBACK_ACCENT = '#e8804a';

type LineFieldProps = {
  className?: string;
};

// Fundo de linhas onduladas que correm devagar, acompanham o scroll e se abrem
// em volta do cursor, onde ficam laranja. Usa as cores do tema, então serve
// para o claro e o escuro. Fica só atrás de títulos grandes, nunca de texto de leitura.
export function LineField({ className = '' }: LineFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let isVisible = true;
    let colors = { line: '', accent: '' };

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      colors = {
        line: styles.getPropertyValue('--foreground').trim(),
        accent: styles.getPropertyValue('--primary').trim(),
      };
    };

    const draw = (time: number) => {
      const drift = time * 0.00025;
      const scroll = window.scrollY * 0.0016;
      const bounds = canvas.getBoundingClientRect();
      const pointerX = pointer.x - bounds.left;
      const pointerY = pointer.y - bounds.top;
      const path = new Path2D();

      for (let baseY = -ROW_GAP; baseY <= height + ROW_GAP; baseY += ROW_GAP) {
        const row = baseY / ROW_GAP;

        for (let x = -STEP; x <= width + STEP; x += STEP) {
          let y =
            baseY +
            Math.sin(x * 0.004 + drift * 2.2 + row * 0.55 + scroll) * 14 +
            Math.sin(x * 0.0105 - drift * 1.5 + row * 1.3) * 7;

          const distanceX = x - pointerX;
          const distanceY = y - pointerY;
          const falloff = Math.exp(
            -(distanceX * distanceX + distanceY * distanceY) / (POINTER_RADIUS * POINTER_RADIUS)
          );
          y += (distanceY < 0 ? -1 : 1) * POINTER_PUSH * falloff;

          if (x === -STEP) path.moveTo(x, y);
          else path.lineTo(x, y);
        }
      }

      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;
      context.globalAlpha = 0.13;
      context.strokeStyle = colors.line;
      context.stroke(path);

      if (pointerX > -POINTER_RADIUS * 2) {
        const glow = context.createRadialGradient(
          pointerX,
          pointerY,
          0,
          pointerX,
          pointerY,
          POINTER_RADIUS * 1.5
        );
        try {
          glow.addColorStop(0, colors.accent);
        } catch {
          glow.addColorStop(0, FALLBACK_ACCENT);
        }
        glow.addColorStop(1, 'transparent');
        context.globalAlpha = 0.85;
        context.strokeStyle = glow;
        context.stroke(path);
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (isReduced) draw(0);
      else if (isVisible && !document.hidden) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    // Fora da tela ou com a aba escondida o desenho para
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      start();
    });
    // A troca de tema muda a classe do <html>
    const theme = new MutationObserver(() => {
      readColors();
      if (isReduced) draw(0);
    });

    readColors();
    resize();
    start();
    visibility.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', start);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      theme.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', start);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block size-full ${className}`}
    />
  );
}
