'use client';

import React from 'react';
import { useGamification } from '@/context/GamificationContext';
import { GRID_LEVEL_BY_ID, type GridLevelId } from '@/lib/gamification/gridProgression';

interface GridProgressChipProps {
  levelId: GridLevelId;
  accentColor: string;
}

export function GridProgressChip({ levelId, accentColor }: GridProgressChipProps) {
  const { getGridProgress } = useGamification();
  const level = GRID_LEVEL_BY_ID[levelId];
  const progress = getGridProgress(levelId);

  return (
    <div
      className="inline-flex flex-col items-end text-right text-xs font-mono leading-snug"
      style={{ color: accentColor }}
    >
      <span className="font-semibold tracking-wide">
        {level.label} · {level.pairsLabel}
      </span>
      {progress?.nextLevel && !progress.complete && (
        <span className="text-white/45">
          {progress.remaining} win{progress.remaining === 1 ? '' : 's'} to unlock {progress.nextLevel.label}
        </span>
      )}
      {progress?.complete && progress.nextLevel && (
        <span className="text-emerald-400/80">{progress.nextLevel.label} ready</span>
      )}
    </div>
  );
}