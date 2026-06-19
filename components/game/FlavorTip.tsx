'use client';

import { useEffect, useState } from 'react';
import type { SkinId } from '@/lib/gamification/types';
import { getFlavorTip } from '@/lib/game/flavorText';

interface FlavorTipProps {
  skin: SkinId;
  accent?: string;
  intervalMs?: number;
  className?: string;
}

export function FlavorTip({ skin, accent = '#ff6b00', intervalMs = 7000, className = '' }: FlavorTipProps) {
  const [tip, setTip] = useState(() => getFlavorTip(skin));

  useEffect(() => {
    setTip(getFlavorTip(skin));
    const id = setInterval(() => setTip(getFlavorTip(skin)), intervalMs);
    return () => clearInterval(id);
  }, [skin, intervalMs]);

  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm text-left transition-opacity duration-500 ${className}`}
      style={{ borderColor: `${accent}35`, background: `${accent}0c` }}
      role="status"
      aria-live="polite"
    >
      <p className="text-[10px] font-mono uppercase tracking-widest mb-1.5" style={{ color: accent }}>
        Grok & Bonga say
      </p>
      <p className="text-white/75 leading-relaxed">{tip.title}</p>
      {tip.description && (
        <p className="text-white/45 text-xs mt-1.5 leading-relaxed italic">{tip.description}</p>
      )}
    </div>
  );
}