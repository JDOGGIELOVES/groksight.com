import type { CardBackId, GamificationState } from './types';

export const GAMIFICATION_STORAGE_KEY = 'gs-gamification';

export function createDefaultState(): GamificationState {
  return {
    xp: 0,
    level: 1,
    bongaBalance: 1247,
    totalWins: 0,
    perfectGames: 0,
    loginStreak: 0,
    bestLoginStreak: 0,
    lastDailyClaimDate: null,
    achievementsUnlocked: [],
    winsBySkin: {},
    perfectBySkin: {},
    unlockedCardBacks: ['default'],
    selectedCardBack: 'default',
    totalDailyClaims: 0,
  };
}

export function loadGamificationState(): GamificationState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    return {
      ...createDefaultState(),
      ...parsed,
      unlockedCardBacks: Array.from(
        new Set(['default', ...(parsed.unlockedCardBacks ?? [])])
      ) as CardBackId[],
      achievementsUnlocked: parsed.achievementsUnlocked ?? [],
      winsBySkin: parsed.winsBySkin ?? {},
      perfectBySkin: parsed.perfectBySkin ?? {},
    };
  } catch {
    return createDefaultState();
  }
}

export function saveGamificationState(state: GamificationState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(state));
}