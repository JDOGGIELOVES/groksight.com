import { evaluateAchievements, getAchievementById } from './achievements';
import { reconcileBurnTotals } from './burnLedger';
import {
  consumeScoreBoosterGame,
  consumeStreakShield,
  getDailyBonusMultiplier,
  getScoreBongaMultiplier,
  pruneExpiredBoosters,
} from './boosters';
import {
  GRID_LEVEL_BY_ID,
  recordGridWin,
  xpTierForPairs,
  type GridLevelId,
} from './gridProgression';
import { cardBacksUnlockedAtLevel, getThemeBoostMultiplier, levelFromXp } from './levels';
import {
  getDailyRewardBonga,
  getDailyRewardPoints,
  getDailyRewardXp,
} from './dailyRewards';
import {
  estimateWinScore,
  getSuspicionPenaltyMultiplier,
  recordGame,
} from './gameHistory';
import { canPlayGame, recordGamePlayed } from './security';
import { loadGamificationState, saveGamificationState } from './storage';
import type {
  AchievementDef,
  CardBackId,
  DailyClaimResult,
  GamificationState,
  SkinId,
  WinResult,
} from './types';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function applyAchievementRewards(
  state: GamificationState,
  achievementIds: string[]
): AchievementDef[] {
  const unlocked: AchievementDef[] = [];
  for (const id of achievementIds) {
    const def = getAchievementById(id);
    if (!def) continue;
    unlocked.push(def);
    state.achievementsUnlocked.push(id);
    for (const reward of def.reward) {
      if (reward.type === 'bonga' && reward.amount) {
        state.bongaBalance += reward.amount;
      }
      if (reward.type === 'xp' && reward.amount) {
        state.xp += reward.amount;
      }
      if (reward.type === 'card_back' && reward.cardBackId) {
        if (!state.unlockedCardBacks.includes(reward.cardBackId)) {
          state.unlockedCardBacks.push(reward.cardBackId);
        }
      }
    }
  }
  return unlocked;
}

function syncLevelUnlocks(state: GamificationState): number {
  const prevLevel = state.level;
  state.level = levelFromXp(state.xp);
  const levelUnlocks = cardBacksUnlockedAtLevel(state.level);
  for (const back of levelUnlocks) {
    if (!state.unlockedCardBacks.includes(back)) {
      state.unlockedCardBacks.push(back);
    }
  }
  return Math.max(0, state.level - prevLevel);
}

function grantXp(state: GamificationState, amount: number): number {
  const prevLevel = state.level;
  state.xp += amount;
  syncLevelUnlocks(state);
  return Math.max(0, state.level - prevLevel);
}

export function canClaimDaily(state: GamificationState): boolean {
  return state.lastDailyClaimDate !== todayIso();
}

export function getNextStreakDay(state: GamificationState): number {
  if (!canClaimDaily(state)) return state.loginStreak;
  if (state.lastDailyClaimDate === yesterdayIso()) {
    return state.loginStreak + 1;
  }
  return state.loginStreak > 0 && state.lastDailyClaimDate !== yesterdayIso() ? 1 : Math.max(1, state.loginStreak + 1);
}

export function previewDailyReward(state: GamificationState): {
  points: number;
  xp: number;
  bonga: number;
  streakDay: number;
} {
  let streakDay = state.loginStreak;
  if (canClaimDaily(state)) {
    streakDay = state.lastDailyClaimDate === yesterdayIso() ? state.loginStreak + 1 : 1;
  }
  const day = Math.max(1, streakDay);
  return {
    points: getDailyRewardPoints(day),
    xp: getDailyRewardXp(day),
    bonga: getDailyRewardBonga(day),
    streakDay: day,
  };
}

export function claimDailyReward(state?: GamificationState): DailyClaimResult {
  const s = state ?? loadGamificationState();
  const today = todayIso();

  if (s.lastDailyClaimDate === today) {
    return {
      points: 0,
      xp: 0,
      bonga: 0,
      streak: s.loginStreak,
      alreadyClaimed: true,
      newAchievements: [],
    };
  }

  if (s.lastDailyClaimDate === yesterdayIso()) {
    s.loginStreak += 1;
  } else if (s.lastDailyClaimDate && consumeStreakShield(s)) {
    s.loginStreak = Math.max(1, s.loginStreak);
  } else {
    s.loginStreak = 1;
  }
  s.bestLoginStreak = Math.max(s.bestLoginStreak, s.loginStreak);
  s.lastDailyClaimDate = today;
  s.totalDailyClaims += 1;

  s.activeBoosters = pruneExpiredBoosters(s.activeBoosters);
  const dailyMult = getDailyBonusMultiplier(s);

  const points = getDailyRewardPoints(s.loginStreak);
  const xp = getDailyRewardXp(s.loginStreak);
  const bonga = Math.floor(getDailyRewardBonga(s.loginStreak) * dailyMult);

  s.bongaBalance += bonga;
  grantXp(s, xp);

  const newIds = evaluateAchievements(s);
  const newAchievements = applyAchievementRewards(s, newIds);
  syncLevelUnlocks(s);
  saveGamificationState(s);

  return {
    points,
    xp,
    bonga,
    streak: s.loginStreak,
    alreadyClaimed: false,
    newAchievements,
  };
}

export interface RecordWinInput {
  skin: SkinId;
  moves: number;
  pairs: number;
  gridLevelId: GridLevelId;
  difficulty?: 'easy' | 'medium' | 'hard';
  /** Optional live score for game-history verification */
  score?: number;
}

export interface WinResultWithGrid extends WinResult {
  newlyUnlockedGrid?: GridLevelId;
}

const DIFFICULTY_XP: Record<string, number> = {
  easy: 35,
  medium: 55,
  hard: 80,
};

export function recordWin(input: RecordWinInput, state?: GamificationState): WinResultWithGrid {
  const rateStatus = canPlayGame();
  if (!rateStatus.allowed) {
    return {
      xpGained: 0,
      bongaGained: 0,
      levelUps: 0,
      newAchievements: [],
      perfect: input.moves <= input.pairs,
      rateLimited: true,
    };
  }

  recordGamePlayed();

  const s = state ?? loadGamificationState();
  const gridLevel = GRID_LEVEL_BY_ID[input.gridLevelId];
  const pairCount = gridLevel?.pairs ?? input.pairs;
  const perfect = input.moves <= pairCount;
  const diffKey = input.difficulty ?? xpTierForPairs(pairCount);
  const diffXp = DIFFICULTY_XP[diffKey] ?? 35;
  const perfectBonus = perfect ? 45 : 0;
  const streakBonus = Math.min(30, s.loginStreak * 4);
  const themeBoost = getThemeBoostMultiplier(s.level);

  s.activeBoosters = pruneExpiredBoosters(s.activeBoosters);
  const scoreMult = getScoreBongaMultiplier(s);

  const historyScore =
    input.score ?? estimateWinScore(input.moves, pairCount, perfect);
  const historyResult = recordGame(
    input.moves,
    pairCount,
    perfect,
    historyScore,
    input.skin
  );

  const penaltyMult = getSuspicionPenaltyMultiplier();
  const rewardPenaltyApplied = penaltyMult < 1;

  const xpGained = Math.floor((diffXp + perfectBonus + streakBonus) * themeBoost);
  const bongaGained = Math.floor(
    (25 + diffXp * 0.5 + (perfect ? 40 : 0)) * scoreMult * penaltyMult
  );

  if (s.activeBoosters.scoreMultiplier) {
    consumeScoreBoosterGame(s);
  }

  s.totalWins += 1;
  s.winsBySkin[input.skin] = (s.winsBySkin[input.skin] ?? 0) + 1;
  if (perfect) {
    s.perfectGames += 1;
    s.perfectBySkin[input.skin] = (s.perfectBySkin[input.skin] ?? 0) + 1;
  }
  s.bongaBalance += bongaGained;
  const levelUps = grantXp(s, xpGained);

  const newlyUnlockedGrid = recordGridWin(input.gridLevelId, s);

  const newIds = evaluateAchievements(s);
  const newAchievements = applyAchievementRewards(s, newIds);
  const extraLevelUps = syncLevelUnlocks(s);
  saveGamificationState(s);

  return {
    xpGained,
    bongaGained,
    levelUps: levelUps + extraLevelUps,
    newAchievements,
    perfect,
    newlyUnlockedGrid: newlyUnlockedGrid ?? undefined,
    suspiciousActivity: historyResult.suspicious,
    rewardPenaltyApplied,
  };
}

export function selectCardBack(cardBackId: CardBackId, state?: GamificationState): boolean {
  const s = state ?? loadGamificationState();
  if (!s.unlockedCardBacks.includes(cardBackId)) return false;
  s.selectedCardBack = cardBackId;
  saveGamificationState(s);
  return true;
}

export function getGamificationSnapshot(): GamificationState {
  const s = loadGamificationState();
  syncLevelUnlocks(s);
  reconcileBurnTotals(s);
  saveGamificationState(s);
  return s;
}