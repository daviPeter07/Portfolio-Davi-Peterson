'use client';

import { useEffect, useState } from 'react';

export const APP_READY_EVENT = 'app:ready';

export function markAppReady() {
  document.documentElement.dataset.ready = 'true';
  window.dispatchEvent(new Event(APP_READY_EVENT));
}

// Fica verdadeiro quando a abertura da página termina e o conteúdo pode entrar
export function useAppReady() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (document.documentElement.dataset.ready === 'true') {
      setIsReady(true);
      return;
    }

    const onReady = () => setIsReady(true);
    window.addEventListener(APP_READY_EVENT, onReady);
    return () => window.removeEventListener(APP_READY_EVENT, onReady);
  }, []);

  return isReady;
}
