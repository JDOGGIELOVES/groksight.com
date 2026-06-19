import type { CardBackId } from './types';

export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.floor(120 * Math.pow(level - 1, 1.45));
}

export function xpToNextLevel(xp: number, level: number): { current: number; required: number; progress: number } {
  const currentLevelXp = xpRequiredForLevel(level);
  const nextLevelXp = xpRequiredForLevel(level + 1);
  const span = Math.max(1, nextLevelXp - currentLevelXp);
  const current = Math.max(0, xp - currentLevelXp);
  return {
    current,
    required: span,
    progress: Math.min(100, Math.floor((current / span) * 100)),
  };
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpRequiredForLevel(level + 1)) {
    level += 1;
    if (level > 99) break;
  }
  return level;
}

/** Theme boost: +2% match XP per level, capped at +40% */
export function getThemeBoostMultiplier(level: number): number {
  return 1 + Math.min(0.4, (level - 1) * 0.02);
}

export const LEVEL_CARD_BACK_UNLOCKS: { level: number; cardBackId: CardBackId }[] = [
  { level: 2, cardBackId: 'ember' },
  { level: 5, cardBackId: 'neon' },
  { level: 8, cardBackId: 'aurora' },
  { level: 12, cardBackId: 'void' },
];

export function cardBacksUnlockedAtLevel(level: number): CardBackId[] {
  return LEVEL_CARD_BACK_UNLOCKS.filter((u) => level >= u.level).map((u) => u.cardBackId);
}