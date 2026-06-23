'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export const MEMORY_TUTORIAL_KEY = 'gs-memory-tutorial-v2';

export function useMemoryTutorial(options?: { showOnFirstVisit?: boolean }) {
  const [open, setOpen] = useState(false);
  const pendingRef = useRef<(() => void) | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    if (!options?.showOnFirstVisit || typeof window === 'undefined') return;
    if (localStorage.getItem(MEMORY_TUTORIAL_KEY) === '1') return;
    setOpen(true);
  }, [options?.showOnFirstVisit]);

  const runWithTutorial = useCallback((action: () => void) => {
    if (typeof window === 'undefined') {
      action();
      return;
    }
    if (localStorage.getItem(MEMORY_TUTORIAL_KEY) === '1') {
      action();
      return;
    }
    pendingRef.current = action;
    setOpen(true);
  }, []);

  const completeTutorial = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(MEMORY_TUTORIAL_KEY, '1');
    }
    setOpen(false);
    const next = pendingRef.current;
    pendingRef.current = null;
    next?.();
  }, []);

  const skipTutorial = completeTutorial;

  return {
    tutorialOpen: open,
    runWithTutorial,
    completeTutorial,
    skipTutorial,
  };
}