'use client';

import React from 'react';
import { useGamification } from '@/context/GamificationContext';
import type { SkinAccent } from './TitleGamificationHub';

interface ShopOpenButtonProps {
  accent: SkinAccent;
  onClick: () => void;
  variant?: 'primary' | 'ghost';
  className?: string;
}

export function ShopOpenButton({
  accent,
  onClick,
  variant = 'ghost',
  className = '',
}: ShopOpenButtonProps) {
  const { state } = useGamification();

  const base =
    variant === 'primary'
      ? 'font-medium'
      : 'border border-white/20 hover:bg-white/5';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-6 py-2.5 text-sm rounded-2xl transition inline-flex items-center gap-2 ${base} ${className}`}
      style={
        variant === 'primary'
          ? { background: accent.glow, border: `1px solid ${accent.primary}` }
          : undefined
      }
    >
      <span>🛒</span>
      <span>Shop</span>
      <span className="text-[10px] font-mono text-white/50 tabular-nums">
        {state.bongaBalance.toLocaleString()}
      </span>
    </button>
  );
}