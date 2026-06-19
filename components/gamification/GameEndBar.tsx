'use client';

import React from 'react';
import { ClaimRewardsButton } from '@/components/wallet/ClaimRewardsButton';
import { ShopOpenButton } from './ShopOpenButton';
import type { SkinAccent } from './TitleGamificationHub';

interface GameEndBarProps {
  score: number;
  accent: SkinAccent;
  onShopOpen: () => void;
  onEnd: () => void;
  onRestart: () => void;
  restartLabel: string;
  endLabel?: string;
  claimClassName: string;
  onClaimSuccess?: () => void;
}

export function GameEndBar({
  score,
  accent,
  onShopOpen,
  onEnd,
  onRestart,
  restartLabel,
  endLabel = 'END RUN',
  claimClassName,
  onClaimSuccess,
}: GameEndBarProps) {
  return (
    <div className="flex justify-center gap-3 mt-10 flex-wrap">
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
  );
}