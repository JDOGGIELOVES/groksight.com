import { isSuspicionFlagActive } from './gameHistory';
import type { GamificationState } from './types';

export const SECURITY_LIMITS = {
  MAX_WALLET_CLAIMS_PER_24H: 3,
  MIN_MATCHES_BEFORE_CLAIM: 20,
  MIN_VAULT_FOR_ONCHAIN_CLAIM: 5000,
  CLAIM_COOLDOWN_MS: 30 * 60 * 1000,
  MAX_GAMES_PER_HOUR: 50,
  WINDOW_24H_MS: 24 * 60 * 60 * 1000,
  WINDOW_1H_MS: 60 * 60 * 1000,
} as const;

const CHECKSUM_SALT = 'gs-mem-integrity-v1';
const META_KEY = 'gs-security-meta';

export interface PersistedGamification {
  v: 1;
  state: GamificationState;
  checksum: string;
}

interface SecurityMeta {
  winTimestamps: number[];
  walletClaims: Record<string, number[]>;
}

export interface WalletClaimStatus {
  allowed: boolean;
  reason?: string;
  claimsUsed24h: number;
  claimsRemaining: number;
  cooldownMs: number;
  matchesPlayed: number;
  matchesRequired: number;
  vaultBalance: number;
  vaultRequired: number;
  vaultShortfall: number;
}

export interface GameRateStatus {
  allowed: boolean;
  reason?: string;
  gamesThisHour: number;
  remaining: number;
}

function now(): number {
  return Date.now();
}

function pruneTimestamps(timestamps: number[], windowMs: number): number[] {
  const cutoff = now() - windowMs;
  return timestamps.filter((t) => t >= cutoff);
}

function loadMeta(): SecurityMeta {
  if (typeof window === 'undefined') {
    return { winTimestamps: [], walletClaims: {} };
  }
  try {
    const raw = JSON.parse(localStorage.getItem(META_KEY) || 'null');
    if (!raw || typeof raw !== 'object') {
      return { winTimestamps: [], walletClaims: {} };
    }
    return {
      winTimestamps: Array.isArray(raw.winTimestamps) ? raw.winTimestamps : [],
      walletClaims: raw.walletClaims && typeof raw.walletClaims === 'object' ? raw.walletClaims : {},
    };
  } catch {
    return { winTimestamps: [], walletClaims: {} };
  }
}

function saveMeta(meta: SecurityMeta): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

/** Fields protected from casual localStorage edits */
export function checksumPayload(state: GamificationState): string {
  return JSON.stringify({
    xp: state.xp,
    level: state.level,
    bongaBalance: state.bongaBalance,
    bongaBurned: state.bongaBurned,
    bongaSpent: state.bongaSpent,
    totalWins: state.totalWins,
    perfectGames: state.perfectGames,
    loginStreak: state.loginStreak,
    bestLoginStreak: state.bestLoginStreak,
    achievementsUnlocked: [...state.achievementsUnlocked].sort(),
    unlockedCardBacks: [...state.unlockedCardBacks].sort(),
    ownedNftIds: [...state.ownedNftIds].sort(),
    unlockedThemes: [...state.unlockedThemes].sort(),
    gridWins: state.gridWins,
    winsBySkin: state.winsBySkin,
    perfectBySkin: state.perfectBySkin,
  });
}

export function computeChecksum(state: GamificationState): string {
  const payload = CHECKSUM_SALT + checksumPayload(state);
  let hash = 5381;
  for (let i = 0; i < payload.length; i++) {
    hash = ((hash << 5) + hash) ^ payload.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}

export function verifyChecksum(state: GamificationState, checksum: string): boolean {
  return computeChecksum(state) === checksum;
}

/** Clamp inflated stats when tampering is detected — keeps play fun, blocks abuse */
export function sanitizeTamperedState(state: GamificationState): GamificationState {
  const maxXpFromWins = state.totalWins * 200 + 500;
  const maxBongaFromWins = 1247 + state.totalWins * 120 + state.perfectGames * 40;

  return {
    ...state,
    xp: Math.min(state.xp, maxXpFromWins),
    level: Math.min(state.level, Math.max(1, Math.floor(state.totalWins / 5) + 1)),
    bongaBalance: Math.min(state.bongaBalance, maxBongaFromWins),
    perfectGames: Math.min(state.perfectGames, state.totalWins),
    achievementsUnlocked: state.achievementsUnlocked.slice(0, 20),
  };
}

export function wrapForStorage(state: GamificationState): PersistedGamification {
  return { v: 1, state, checksum: computeChecksum(state) };
}

export function unwrapFromStorage(raw: unknown): GamificationState | null {
  if (!raw || typeof raw !== 'object') return null;

  if ('v' in raw && (raw as PersistedGamification).v === 1 && 'state' in raw && 'checksum' in raw) {
    const persisted = raw as PersistedGamification;
    if (verifyChecksum(persisted.state, persisted.checksum)) {
      return persisted.state;
    }
    return sanitizeTamperedState(persisted.state);
  }

  return raw as GamificationState;
}

export function getGameRateStatus(): GameRateStatus {
  const meta = loadMeta();
  const winTimestamps = pruneTimestamps(meta.winTimestamps, SECURITY_LIMITS.WINDOW_1H_MS);
  const gamesThisHour = winTimestamps.length;
  const remaining = Math.max(0, SECURITY_LIMITS.MAX_GAMES_PER_HOUR - gamesThisHour);

  if (gamesThisHour >= SECURITY_LIMITS.MAX_GAMES_PER_HOUR) {
    return {
      allowed: false,
      reason: `Hourly limit reached (${SECURITY_LIMITS.MAX_GAMES_PER_HOUR} games/hour). Take a short break!`,
      gamesThisHour,
      remaining: 0,
    };
  }

  return {
    allowed: true,
    gamesThisHour,
    remaining,
  };
}

export function recordGamePlayed(): GameRateStatus {
  const meta = loadMeta();
  meta.winTimestamps = pruneTimestamps(meta.winTimestamps, SECURITY_LIMITS.WINDOW_1H_MS);
  meta.winTimestamps.push(now());
  saveMeta(meta);
  return getGameRateStatus();
}

export function canPlayGame(): GameRateStatus {
  return getGameRateStatus();
}

export function getWalletClaimStatus(
  walletAddress: string,
  totalWins: number,
  vaultBalance = 0
): WalletClaimStatus {
  const meta = loadMeta();
  const key = walletAddress.slice(0, 44);
  const claims = pruneTimestamps(meta.walletClaims[key] ?? [], SECURITY_LIMITS.WINDOW_24H_MS);
  const claimsUsed24h = claims.length;
  const claimsRemaining = Math.max(0, SECURITY_LIMITS.MAX_WALLET_CLAIMS_PER_24H - claimsUsed24h);
  const lastClaim = claims.length ? Math.max(...claims) : 0;
  const cooldownMs = lastClaim
    ? Math.max(0, SECURITY_LIMITS.CLAIM_COOLDOWN_MS - (now() - lastClaim))
    : 0;
  const vaultRequired = SECURITY_LIMITS.MIN_VAULT_FOR_ONCHAIN_CLAIM;
  const vaultShortfall = Math.max(0, vaultRequired - vaultBalance);

  const base = {
    claimsUsed24h,
    claimsRemaining,
    cooldownMs,
    matchesPlayed: totalWins,
    matchesRequired: SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM,
    vaultBalance,
    vaultRequired,
    vaultShortfall,
  };

  if (vaultBalance < vaultRequired) {
    return {
      ...base,
      allowed: false,
      reason: `Vault needs ${vaultShortfall.toLocaleString()} more $BONGA (${vaultRequired.toLocaleString()} minimum for on-chain claims).`,
    };
  }

  if (isSuspicionFlagActive()) {
    return {
      ...base,
      allowed: false,
      reason: 'Account flagged for suspicious perfect-game activity. On-chain claims paused for 24h.',
    };
  }

  if (totalWins < SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM) {
    return {
      ...base,
      allowed: false,
      reason: `Play ${SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM - totalWins} more matches before your first wallet claim.`,
    };
  }

  if (claimsUsed24h >= SECURITY_LIMITS.MAX_WALLET_CLAIMS_PER_24H) {
    return {
      ...base,
      allowed: false,
      reason: `Wallet claim limit reached (${SECURITY_LIMITS.MAX_WALLET_CLAIMS_PER_24H}/24h). Resets on a rolling window.`,
    };
  }

  if (cooldownMs > 0) {
    const mins = Math.ceil(cooldownMs / 60000);
    return {
      ...base,
      allowed: false,
      reason: `Claim cooldown — try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
    };
  }

  return { ...base, allowed: true };
}

export function recordWalletClaim(walletAddress: string): void {
  const meta = loadMeta();
  const key = walletAddress.slice(0, 44);
  const claims = pruneTimestamps(meta.walletClaims[key] ?? [], SECURITY_LIMITS.WINDOW_24H_MS);
  claims.push(now());
  meta.walletClaims[key] = claims;
  saveMeta(meta);
}

export function clearSecurityMeta(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(META_KEY);
}