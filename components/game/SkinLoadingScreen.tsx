'use client';

import { useEffect, useState } from 'react';
import type { SkinId } from '@/lib/gamification/types';
import { getFlavorTip } from '@/lib/game/flavorText';

const SKIN_META: Record<SkinId, { emoji: string; label: string; gradient: string }> = {
  cosmic: { emoji: '🚀', label: 'Cosmic Realm', gradient: 'from-orange-500/20 to-purple-600/30' },
  farm: { emoji: '🐄', label: 'Farm Realm', gradient: 'from-green-400/20 to-sky-300/20' },
  cyberpunk: { emoji: '🌃', label: 'Cyberpunk Realm', gradient: 'from-fuchsia-500/20 to-cyan-400/20' },
  ocean: { emoji: '🐠', label: 'Ocean Realm', gradient: 'from-teal-500/20 to-cyan-500/15' },
  dino: { emoji: '🦖', label: 'Dino Realm', gradient: 'from-lime-600/20 to-orange-500/15' },
  safari: { emoji: '🦁', label: 'Safari Realm', gradient: 'from-emerald-600/20 to-amber-600/15' },
};

interface SkinLoadingScreenProps {
  skin: SkinId;
}

export function SkinLoadingScreen({ skin }: SkinLoadingScreenProps) {
  const meta = SKIN_META[skin];
  const [tip, setTip] = useState(() => getFlavorTip(skin));

  useEffect(() => {
    const id = setInterval(() => setTip(getFlavorTip(skin)), 4000);
    return () => clearInterval(id);
  }, [skin]);

  return (
    <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center px-6 text-white">
      <div className={`absolute inset-0 bg-gradient-to-br ${meta.gradient} pointer-events-none`} />
      <div className="relative z-10 text-center max-w-md">
        <span className="text-5xl mb-4 block animate-pulse" aria-hidden>
          {meta.emoji}
        </span>
        <p className="text-xs font-mono tracking-[0.35em] text-white/50 uppercase mb-2">
          Loading {meta.label}
        </p>
        <div className="w-48 h-1 mx-auto rounded-full bg-white/10 overflow-hidden mb-8">
          <div className="h-full w-1/3 rounded-full bg-orange-400 animate-pulse" />
        </div>
        <p className="text-sm text-white/70 leading-relaxed">{tip.title}</p>
        {tip.description && (
          <p className="text-xs text-white/45 mt-2 italic">{tip.description}</p>
        )}
      </div>
    </div>
  );
}