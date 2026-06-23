import type { SkinId } from './types';

export const GAME_HISTORY_LIMITS = {
  MAX_HISTORY: 20,
  SUSPICION_WINDOW: 10,
  PERFECT_THRESHOLD: 5,
  FLAG_DURATION_MS: 24 * 60 * 60 * 1000,
  PENALTY_MULTIPLIER: 0.25,
} as const;

export const SUSPICIOUS_ACTIVITY_MESSAGE =
  'Too many perfect games recently. Take a break!';

const STORAGE_KEY = 'gs-game-history';
const SUSPICION_KEY = 'gs-suspicion-until';

export interface GameRecord {
  timestamp: number;
  moves: number;
  pairsMatched: number;
  isPerfect: boolean;
  score: number;
  skin?: SkinId;
  hash: string;
}

export interface GameHistoryRecordResult {
  record: GameRecord;
  suspicious: boolean;
  perfectCountInWindow: number;
}

function hashMoves(moves: number, pairs: number, score: number, timestamp: number): string {
  const payload = `gs-moves-v1:${moves}:${pairs}:${score}:${timestamp}`;
  let hash = 5381;
  for (let i = 0; i < payload.length; i++) {
    hash = ((hash << 5) + hash) ^ payload.charCodeAt(i);
  }
  return (hash >>> 0).toString(36).padStart(7, '0').slice(0, 16);
}

function loadHistory(): GameRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? (raw as GameRecord[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: GameRecord[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function getSuspicionUntil(): number {
  if (typeof window === 'undefined') return 0;
  const raw = Number(localStorage.getItem(SUSPICION_KEY) ?? 0);
  return Number.isFinite(raw) ? raw : 0;
}

function setSuspicionUntil(untilMs: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SUSPICION_KEY, String(untilMs));
}

export function isSuspicionFlagActive(): boolean {
  return Date.now() < getSuspicionUntil();
}

export function getSuspicionPenaltyMultiplier(): number {
  return isSuspicionFlagActive() ? GAME_HISTORY_LIMITS.PENALTY_MULTIPLIER : 1;
}

export function getSuspicionStatus(): {
  flagged: boolean;
  untilMs: number;
  remainingMs: number;
} {
  const untilMs = getSuspicionUntil();
  const flagged = Date.now() < untilMs;
  return {
    flagged,
    untilMs,
    remainingMs: flagged ? Math.max(0, untilMs - Date.now()) : 0,
  };
}

function analyzeGameHistory(history: GameRecord[]): {
  suspicious: boolean;
  perfectCount: number;
} {
  const recent = history.slice(0, GAME_HISTORY_LIMITS.SUSPICION_WINDOW);
  const perfectCount = recent.filter((g) => g.isPerfect).length;
  return {
    suspicious: perfectCount >= GAME_HISTORY_LIMITS.PERFECT_THRESHOLD,
    perfectCount,
  };
}

/** Call before allowing a claim — returns true if activity looks suspicious. */
export function checkForSuspiciousActivity(): boolean {
  if (isSuspicionFlagActive()) return true;
  return analyzeGameHistory(loadHistory()).suspicious;
}

/**
 * Record a completed game (call after game ends).
 * GameHistory.recordGame(totalMoves, matchedPairs, isPerfectGame, finalScore)
 */
export function recordGame(
  moves: number,
  pairsMatched: number,
  isPerfect: boolean,
  score: number,
  skin?: SkinId
): GameHistoryRecordResult {
  return recordGameHistory({
    moves,
    pairsMatched,
    isPerfect,
    score,
    skin,
  });
}

export function recordGameHistory(input: {
  moves: number;
  pairsMatched: number;
  isPerfect: boolean;
  score: number;
  skin?: SkinId;
}): GameHistoryRecordResult {
  const timestamp = Date.now();
  const record: GameRecord = {
    timestamp,
    moves: input.moves,
    pairsMatched: input.pairsMatched,
    isPerfect: input.isPerfect,
    score: input.score,
    skin: input.skin,
    hash: hashMoves(input.moves, input.pairsMatched, input.score, timestamp),
  };

  const history = loadHistory();
  history.unshift(record);
  if (history.length > GAME_HISTORY_LIMITS.MAX_HISTORY) {
    history.length = GAME_HISTORY_LIMITS.MAX_HISTORY;
  }
  saveHistory(history);

  const check = analyzeGameHistory(history);
  if (check.suspicious) {
    setSuspicionUntil(Date.now() + GAME_HISTORY_LIMITS.FLAG_DURATION_MS);
    if (typeof console !== 'undefined') {
      console.warn(
        `[GrokSight] Suspicious activity: ${check.perfectCount} perfect games in last ${GAME_HISTORY_LIMITS.SUSPICION_WINDOW}. Rewards reduced for 24h.`
      );
    }
  }

  return {
    record,
    suspicious: check.suspicious,
    perfectCountInWindow: check.perfectCount,
  };
}

export function getGameHistory(): GameRecord[] {
  return loadHistory();
}

export function clearGameHistory(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SUSPICION_KEY);
}

export function estimateWinScore(moves: number, pairs: number, isPerfect: boolean): number {
  const base = Math.max(0, pairs * 120 - moves * 5);
  return base + (isPerfect ? 200 : 0);
}