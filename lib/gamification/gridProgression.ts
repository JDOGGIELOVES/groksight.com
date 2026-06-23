import type { GamificationState, GridLevelId } from './types';

export type { GridLevelId };

export interface GridLevelDef {
  id: GridLevelId;
  cols: number;
  rows: number;
  pairs: number;
  label: string;
  pairsLabel: string;
  winsToUnlockNext: number | null;
  nextId: GridLevelId | null;
}

export const GRID_LEVELS: GridLevelDef[] = [
  {
    id: '3x3',
    cols: 3,
    rows: 4,
    pairs: 6,
    label: '3×3',
    pairsLabel: '6 pairs',
    winsToUnlockNext: 3,
    nextId: '4x4',
  },
  {
    id: '4x4',
    cols: 4,
    rows: 4,
    pairs: 8,
    label: '4×4',
    pairsLabel: '8 pairs',
    winsToUnlockNext: 5,
    nextId: '5x5',
  },
  {
    id: '5x5',
    cols: 5,
    rows: 5,
    pairs: 12,
    label: '5×5',
    pairsLabel: '12 pairs',
    winsToUnlockNext: 5,
    nextId: '6x6',
  },
  {
    id: '6x6',
    cols: 6,
    rows: 6,
    pairs: 18,
    label: '6×6',
    pairsLabel: '18 pairs',
    winsToUnlockNext: 5,
    nextId: '7x7',
  },
  {
    id: '7x7',
    cols: 7,
    rows: 7,
    pairs: 24,
    label: '7×7',
    pairsLabel: '24 pairs',
    winsToUnlockNext: 5,
    nextId: '8x8',
  },
  {
    id: '8x8',
    cols: 8,
    rows: 8,
    pairs: 32,
    label: '8×8',
    pairsLabel: '32 pairs',
    winsToUnlockNext: null,
    nextId: null,
  },
];

export const GRID_LEVEL_BY_ID: Record<GridLevelId, GridLevelDef> = Object.fromEntries(
  GRID_LEVELS.map((l) => [l.id, l])
) as Record<GridLevelId, GridLevelDef>;

export function getGridWins(state: GamificationState): Partial<Record<GridLevelId, number>> {
  return state.gridWins ?? {};
}

export function isGridLevelUnlocked(levelId: GridLevelId, state?: GamificationState): boolean {
  const wins = state ? getGridWins(state) : {};
  const index = GRID_LEVELS.findIndex((l) => l.id === levelId);
  if (index <= 0) return true;

  for (let i = 0; i < index; i++) {
    const level = GRID_LEVELS[i];
    const required = level.winsToUnlockNext ?? 0;
    if ((wins[level.id] ?? 0) < required) return false;
  }
  return true;
}

export function getUnlockedGridLevels(state?: GamificationState): GridLevelId[] {
  return GRID_LEVELS.filter((l) => isGridLevelUnlocked(l.id, state)).map((l) => l.id);
}

export interface GridUnlockProgress {
  levelId: GridLevelId;
  level: GridLevelDef;
  wins: number;
  required: number;
  remaining: number;
  complete: boolean;
  nextLevel: GridLevelDef | null;
}

export function getGridUnlockProgress(
  levelId: GridLevelId,
  state?: GamificationState
): GridUnlockProgress | null {
  const level = GRID_LEVEL_BY_ID[levelId];
  if (!level || level.winsToUnlockNext == null) return null;

  const wins = state ? (getGridWins(state)[levelId] ?? 0) : 0;
  const required = level.winsToUnlockNext;
  const nextLevel = level.nextId ? GRID_LEVEL_BY_ID[level.nextId] : null;

  return {
    levelId,
    level,
    wins,
    required,
    remaining: Math.max(0, required - wins),
    complete: wins >= required,
    nextLevel,
  };
}

/** Highest unlocked level the player can still progress on, or last level */
/** Next grid to offer after completing the current tier (e.g. 3×3 → 4×4). */
export function getPlayableNextGrid(
  currentLevelId: GridLevelId,
  state?: GamificationState
): GridLevelDef | null {
  const progress = getGridUnlockProgress(currentLevelId, state);
  if (!progress?.complete || !progress.nextLevel) return null;
  if (!isGridLevelUnlocked(progress.nextLevel.id, state)) return null;
  return progress.nextLevel;
}

export function getActiveGridProgress(state?: GamificationState): GridUnlockProgress | null {
  const unlocked = getUnlockedGridLevels(state);
  for (let i = unlocked.length - 1; i >= 0; i--) {
    const progress = getGridUnlockProgress(unlocked[i], state);
    if (progress && !progress.complete) return progress;
  }
  const last = GRID_LEVELS[GRID_LEVELS.length - 1];
  return getGridUnlockProgress(last.id, state);
}

export function xpTierForPairs(pairs: number): 'easy' | 'medium' | 'hard' {
  if (pairs <= 6) return 'easy';
  if (pairs <= 12) return 'medium';
  return 'hard';
}

export function recordGridWin(levelId: GridLevelId, state: GamificationState): GridLevelId | null {
  state.gridWins = { ...getGridWins(state) };
  state.gridWins[levelId] = (state.gridWins[levelId] ?? 0) + 1;

  const level = GRID_LEVEL_BY_ID[levelId];
  if (!level?.nextId || level.winsToUnlockNext == null) return null;

  const wins = state.gridWins[levelId] ?? 0;
  if (wins >= level.winsToUnlockNext && isGridLevelUnlocked(level.nextId, state)) {
    return level.nextId;
  }
  return null;
}