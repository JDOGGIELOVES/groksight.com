import type { CardBackId, GamificationState } from './types';
import {
  computeChecksum,
  sanitizeTamperedState,
  unwrapFromStorage,
  verifyChecksum,
  wrapForStorage,
} from './security';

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

function normalizeState(parsed: Partial<GamificationState>): GamificationState {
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
}

export function loadGamificationState(): GamificationState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);

    const unwrapped = unwrapFromStorage(parsed);
    if (unwrapped) {
      return normalizeState(unwrapped);
    }

    const legacy = normalizeState(parsed as Partial<GamificationState>);
    if (parsed.checksum && !verifyChecksum(legacy, parsed.checksum)) {
      return sanitizeTamperedState(legacy);
    }
    return legacy;
  } catch {
    return createDefaultState();
  }
}

export function saveGamificationState(state: GamificationState): void {
  if (typeof window === 'undefined') return;
  const wrapped = wrapForStorage(state);
  localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(wrapped));
}

export function getStoredChecksum(state: GamificationState): string {
  return computeChecksum(state);
}