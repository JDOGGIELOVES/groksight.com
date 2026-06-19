'use client';

import { useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { GRID_LEVEL_BY_ID, type GridLevelId } from '@/lib/gamification/gridProgression';
import type { SkinId } from '@/lib/gamification/types';
import type { WinResultWithGrid } from '@/lib/gamification/engine';
import {
  getMismatchFlavor,
  getStartFlavor,
  getWinFlavor,
} from '@/lib/game/flavorText';

export function useMemoryGameFlavor(skin: SkinId) {
  const mismatchCounter = useRef({ current: 0 });

  const resetMismatchCounter = useCallback(() => {
    mismatchCounter.current.current = 0;
  }, []);

  const showStartFlavor = useCallback(
    (levelId: GridLevelId) => {
      const config = GRID_LEVEL_BY_ID[levelId];
      const { title, description } = getStartFlavor(skin, config);
      toast.success(title, { description });
    },
    [skin]
  );

  const showWinFlavor = useCallback(
    (result: WinResultWithGrid, finalMoves: number) => {
      const { title, description } = getWinFlavor(skin, result, finalMoves);
      toast.success(title, { description, duration: 6000 });
    },
    [skin]
  );

  const onMismatch = useCallback(() => {
    const msg = getMismatchFlavor(skin, mismatchCounter.current);
    if (msg) {
      toast.info(msg.title, { description: msg.description, duration: 2800 });
    }
  }, [skin]);

  return { showStartFlavor, showWinFlavor, onMismatch, resetMismatchCounter };
}