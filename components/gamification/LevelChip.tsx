'use client';

import { useGamification } from '@/context/GamificationContext';

interface LevelChipProps {
  accent?: string;
}

export function LevelChip({ accent = '#ff6b00' }: LevelChipProps) {
  const { state, levelProgress } = useGamification();
  return (
    <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs">
      <span className="font-mono" style={{ color: accent }}>
        LVL {state.level}
      </span>
      <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${levelProgress.progress}%`, background: accent }}
        />
      </div>
    </div>
  );
}