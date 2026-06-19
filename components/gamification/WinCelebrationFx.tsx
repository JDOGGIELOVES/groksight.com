'use client';

import React from 'react';
import { useGamification } from '@/context/GamificationContext';

interface WinCelebrationFxProps {
  active: boolean;
}

const PARTICLE_SETS: Record<string, string[]> = {
  confetti: ['🎉', '🎊', '✨', '🌟', '💫'],
  neon_burst: ['⚡', '✨', '💜', '💙', '🩷'],
  coin_shower: ['🪙', '💰', '✨', '🪙', '💎'],
  aurora_wave: ['🌈', '💚', '💙', '💜', '✨'],
};

export function WinCelebrationFx({ active }: WinCelebrationFxProps) {
  const { winAnimationClass, state } = useGamification();
  const anim = state.selectedWinAnimation;

  if (!active || anim === 'default' || !winAnimationClass) return null;

  const particles = PARTICLE_SETS[anim] ?? ['✨'];

  return (
    <div className={`gs-winfx-overlay ${winAnimationClass}`} aria-hidden>
      {particles.flatMap((emoji, setIdx) =>
        Array.from({ length: 8 }).map((_, i) => (
          <span
            key={`${setIdx}-${i}`}
            className="gs-winfx-particle"
            style={{
              left: `${10 + ((setIdx * 17 + i * 11) % 80)}%`,
              animationDelay: `${(i * 0.12 + setIdx * 0.05).toFixed(2)}s`,
              animationDuration: `${(1.8 + (i % 3) * 0.4).toFixed(1)}s`,
            }}
          >
            {emoji}
          </span>
        ))
      )}
    </div>
  );
}