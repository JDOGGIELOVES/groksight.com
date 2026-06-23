'use client';

import React, { useMemo } from 'react';
import { ClaimRewardsButton } from '@/components/wallet/ClaimRewardsButton';
import { useGamification } from '@/context/GamificationContext';
import type { GridLevelId } from '@/lib/gamification/gridProgression';
import { ShopOpenButton } from './ShopOpenButton';
import type { SkinAccent } from './TitleGamificationHub';

interface GameEndBarProps {
  score: number;
  accent: SkinAccent;
  gridLevelId?: GridLevelId;
  gameComplete?: boolean;
  onShopOpen: () => void;
  onEnd: () => void;
  onRestart: () => void;
  onNextLevel?: (levelId: GridLevelId) => void;
  restartLabel: string;
  endLabel?: string;
  claimClassName: string;
  onClaimSuccess?: () => void;
}

export function GameEndBar({
  score,
  accent,
  gridLevelId,
  gameComplete = false,
  onShopOpen,
  onEnd,
  onRestart,
  onNextLevel,
  restartLabel,
  endLabel = 'END RUN',
  claimClassName,
  onClaimSuccess,
}: GameEndBarProps) {
  const { getGridProgress, isGridUnlocked, state } = useGamification();

  const nextLevel = useMemo(() => {
    if (!gameComplete || !gridLevelId) return null;
    const progress = getGridProgress(gridLevelId);
    if (!progress?.complete || !progress.nextLevel) return null;
    if (!isGridUnlocked(progress.nextLevel.id)) return null;
    return progress.nextLevel;
  }, [gameComplete, gridLevelId, getGridProgress, isGridUnlocked, state.gridWins, state.totalWins]);

  return (
    <div className="flex flex-col items-center gap-4 mt-10 w-full">
      {nextLevel && onNextLevel && (
        <button
          type="button"
          onClick={() => onNextLevel(nextLevel.id)}
          className="px-10 py-3.5 text-sm rounded-2xl font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: `linear-gradient(135deg, ${accent.primary}, ${accent.secondary})`,
            boxShadow: `0 8px 28px ${accent.primary}55`,
          }}
        >
          Ready for Next Level → {nextLevel.label} · {nextLevel.pairsLabel}
        </button>
      )}

      <div className="flex justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={onEnd}
          className="px-8 py-2.5 text-sm rounded-2xl border border-white/20 hover:bg-white/5"
        >
          {endLabel}
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="px-8 py-2.5 text-sm rounded-2xl border border-white/20 hover:bg-white/5"
        >
          {restartLabel}
        </button>
        <ClaimRewardsButton
          score={score}
          className={claimClassName}
          onSuccess={onClaimSuccess}
        />
        <ShopOpenButton accent={accent} onClick={onShopOpen} variant="primary" />
      </div>
    </div>
  );
}