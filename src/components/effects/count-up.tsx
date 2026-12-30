'use client';

import { useEffect, useRef, useState } from 'react';

const DURATION_MS = 1600;

// Separa "+1000" ou "2+" em prefixo, número e sufixo; texto sem número é mostrado como está
function parseValue(value: string) {
  const match = /^(\D*)(\d+)(\D*)$/.exec(value);
  return match ? { prefix: match[1], target: Number(match[2]), suffix: match[3] } : null;
}

export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const parsed = parseValue(value);
  const target = parsed?.target ?? 0;
  const hasNumber = parsed !== null;
  const [current, setCurrent] = useState(target);

  useEffect(() => {
    const element = ref.current;
    if (!element || !hasNumber) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / DURATION_MS, 1);
          const eased = 1 - Math.pow(1 - progress, 4);
          setCurrent(Math.round(target * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        setCurrent(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    observer.observe(element);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [target, hasNumber]);

  if (!parsed) return <span>{value}</span>;

  return (
    <span ref={ref} className="tabular-nums">
      {parsed.prefix}
      {current}
      {parsed.suffix}
    </span>
  );
}
