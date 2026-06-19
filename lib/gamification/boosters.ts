import type { ActiveBoosters, GamificationState } from './types';

export function pruneExpiredBoosters(boosters: ActiveBoosters): ActiveBoosters {
  const next = { ...boosters };
  if (next.dailyBonusExpiresAt && next.dailyBonusExpiresAt <= Date.now()) {
    delete next.dailyBonusPct;
    delete next.dailyBonusExpiresAt;
  }
  if (next.scoreMultiplier && next.scoreMultiplier.gamesRemaining <= 0) {
    delete next.scoreMultiplier;
  }
  return next;
}

export function getScoreBongaMultiplier(state: GamificationState): number {
  const boosters = pruneExpiredBoosters(state.activeBoosters);
  return boosters.scoreMultiplier?.multiplier ?? 1;
}

export function consumeScoreBoosterGame(state: GamificationState): void {
  const boosters = pruneExpiredBoosters(state.activeBoosters);
  if (!boosters.scoreMultiplier) return;
  const remaining = boosters.scoreMultiplier.gamesRemaining - 1;
  if (remaining <= 0) {
    delete boosters.scoreMultiplier;
  } else {
    boosters.scoreMultiplier = { ...boosters.scoreMultiplier, gamesRemaining: remaining };
  }
  state.activeBoosters = boosters;
}

export function getDailyBonusMultiplier(state: GamificationState): number {
  const boosters = pruneExpiredBoosters(state.activeBoosters);
  if (boosters.dailyBonusPct && boosters.dailyBonusExpiresAt && boosters.dailyBonusExpiresAt > Date.now()) {
    return 1 + boosters.dailyBonusPct / 100;
  }
  return 1;
}

export function consumeStreakShield(state: GamificationState): boolean {
  if (!state.activeBoosters.streakShield) return false;
  state.activeBoosters = { ...state.activeBoosters, streakShield: false };
  return true;
}