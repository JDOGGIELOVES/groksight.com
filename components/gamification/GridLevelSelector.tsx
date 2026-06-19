'use client';

import React from 'react';
import { useGamification } from '@/context/GamificationContext';
import {
  GRID_LEVELS,
  type GridLevelId,
} from '@/lib/gamification/gridProgression';

export interface GridLevelAccent {
  primary: string;
  border: string;
  glow: string;
}

interface GridLevelSelectorProps {
  accent: GridLevelAccent;
  selectedId: GridLevelId;
  onSelect: (id: GridLevelId) => void;
  onStart: (id: GridLevelId) => void;
}

export function GridLevelSelector({
  accent,
  selectedId,
  onSelect,
  onStart,
}: GridLevelSelectorProps) {
  const { isGridUnlocked, getGridProgress, activeGridProgress } = useGamification();
  const active = activeGridProgress();

  return (
    <div className="max-w-2xl mx-auto mb-6">
      {active && active.nextLevel && !active.complete && (
        <div
          className="mb-4 px-4 py-3 rounded-2xl border text-sm text-center"
          style={{ borderColor: accent.border, background: `${accent.glow}` }}
        >
          <span className="text-white/70">Next unlock: </span>
          <span className="font-semibold" style={{ color: accent.primary }}>
            {active.nextLevel.label}
          </span>
          <span className="text-white/60">
            {' '}
            — win {active.level.label} {active.remaining} more time
            {active.remaining === 1 ? '' : 's'} ({active.wins}/{active.required})
          </span>
        </div>
      )}

      {active?.complete && active.nextLevel && (
        <div
          className="mb-4 px-4 py-3 rounded-2xl border text-sm text-center text-emerald-300/90"
          style={{ borderColor: accent.border, background: 'rgba(16,185,129,0.12)' }}
        >
          {active.nextLevel.label} unlocked — select it below!
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {GRID_LEVELS.map((level) => {
          const unlocked = isGridUnlocked(level.id);
          const progress = getGridProgress(level.id);
          const selected = selectedId === level.id;

          return (
            <button
              key={level.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                if (!unlocked) return;
                onSelect(level.id);
                onStart(level.id);
              }}
              className="px-4 py-4 rounded-2xl border text-left transition-all disabled:opacity-45 disabled:cursor-not-allowed hover:scale-[1.02] disabled:hover:scale-100"
              style={{
                borderColor: selected ? accent.primary : accent.border,
                background: selected ? accent.glow : 'rgba(255,255,255,0.04)',
              }}
              title={
                unlocked
                  ? `${level.label} · ${level.pairsLabel}`
                  : progress?.nextLevel
                    ? `Win ${progress.level.label} ${progress.required} times to unlock`
                    : 'Locked'
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg font-semibold">{level.label}</span>
                {!unlocked && <span className="text-xs opacity-70">🔒</span>}
              </div>
              <div className="text-xs text-white/50 font-mono mt-0.5">{level.pairsLabel}</div>
              {unlocked && progress && progress.required > 0 && !progress.complete && (
                <div className="text-[10px] mt-2 font-mono" style={{ color: accent.primary }}>
                  {progress.wins}/{progress.required} wins → {progress.nextLevel?.label}
                </div>
              )}
              {unlocked && progress?.complete && level.nextId && (
                <div className="text-[10px] mt-2 font-mono text-emerald-400/80">✓ Unlocked next</div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}