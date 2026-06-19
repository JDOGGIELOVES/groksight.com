/**
 * GrokSight — Light reward security (mirrors lib/gamification/security.ts)
 */

const Security = (() => {
  const LIMITS = {
    MAX_WALLET_CLAIMS_PER_24H: 3,
    MIN_MATCHES_BEFORE_CLAIM: 20,
    CLAIM_COOLDOWN_MS: 30 * 60 * 1000,
    MAX_GAMES_PER_HOUR: 50,
    WINDOW_24H_MS: 24 * 60 * 60 * 1000,
    WINDOW_1H_MS: 60 * 60 * 1000,
  };

  const CHECKSUM_SALT = 'gs-mem-integrity-v1';
  const META_KEY = 'gs-security-meta';

  function now() {
    return Date.now();
  }

  function pruneTimestamps(timestamps, windowMs) {
    const cutoff = now() - windowMs;
    return timestamps.filter((t) => t >= cutoff);
  }

  function loadMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(META_KEY) || 'null');
      if (!raw) return { winTimestamps: [], walletClaims: {} };
      return {
        winTimestamps: Array.isArray(raw.winTimestamps) ? raw.winTimestamps : [],
        walletClaims: raw.walletClaims && typeof raw.walletClaims === 'object' ? raw.walletClaims : {},
      };
    } catch {
      return { winTimestamps: [], walletClaims: {} };
    }
  }

  function saveMeta(meta) {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  }

  function checksumPayload(state) {
    return JSON.stringify({
      xp: state.xp,
      level: state.level,
      bongaBalance: state.bongaBalance,
      bongaBurned: state.bongaBurned || 0,
      bongaSpent: state.bongaSpent || 0,
      totalWins: state.totalWins,
      perfectGames: state.perfectGames,
      loginStreak: state.loginStreak,
      bestLoginStreak: state.bestLoginStreak,
      achievementsUnlocked: (state.achievementsUnlocked || []).slice().sort(),
      unlockedCardBacks: (state.unlockedCardBacks || []).slice().sort(),
      ownedNftIds: (state.ownedNftIds || []).slice().sort(),
      unlockedThemes: (state.unlockedThemes || []).slice().sort(),
      gridWins: state.gridWins || {},
      winsBySkin: state.winsBySkin || {},
      perfectBySkin: state.perfectBySkin || {},
    });
  }

  function computeChecksum(state) {
    const payload = CHECKSUM_SALT + checksumPayload(state);
    let hash = 5381;
    for (let i = 0; i < payload.length; i++) {
      hash = ((hash << 5) + hash) ^ payload.charCodeAt(i);
    }
    return (hash >>> 0).toString(36);
  }

  function verifyChecksum(state, checksum) {
    return computeChecksum(state) === checksum;
  }

  function sanitizeTamperedState(state) {
    const maxXp = state.totalWins * 200 + 500;
    const maxBonga = 1247 + state.totalWins * 120 + state.perfectGames * 40;
    return {
      ...state,
      xp: Math.min(state.xp, maxXp),
      level: Math.min(state.level, Math.max(1, Math.floor(state.totalWins / 5) + 1)),
      bongaBalance: Math.min(state.bongaBalance, maxBonga),
      perfectGames: Math.min(state.perfectGames, state.totalWins),
    };
  }

  function wrapForStorage(state) {
    return { v: 1, state, checksum: computeChecksum(state) };
  }

  function unwrapFromStorage(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.v === 1 && raw.state && raw.checksum) {
      if (verifyChecksum(raw.state, raw.checksum)) return raw.state;
      return sanitizeTamperedState(raw.state);
    }
    return raw;
  }

  function getGameRateStatus() {
    const meta = loadMeta();
    const winTimestamps = pruneTimestamps(meta.winTimestamps, LIMITS.WINDOW_1H_MS);
    const gamesThisHour = winTimestamps.length;
    const remaining = Math.max(0, LIMITS.MAX_GAMES_PER_HOUR - gamesThisHour);
    if (gamesThisHour >= LIMITS.MAX_GAMES_PER_HOUR) {
      return {
        allowed: false,
        reason: `Hourly limit reached (${LIMITS.MAX_GAMES_PER_HOUR} games/hour). Take a short break!`,
        gamesThisHour,
        remaining: 0,
      };
    }
    return { allowed: true, gamesThisHour, remaining };
  }

  function recordGamePlayed() {
    const meta = loadMeta();
    meta.winTimestamps = pruneTimestamps(meta.winTimestamps, LIMITS.WINDOW_1H_MS);
    meta.winTimestamps.push(now());
    saveMeta(meta);
    return getGameRateStatus();
  }

  function canPlayGame() {
    return getGameRateStatus();
  }

  function clearMeta() {
    localStorage.removeItem(META_KEY);
  }

  return {
    LIMITS,
    computeChecksum,
    wrapForStorage,
    unwrapFromStorage,
    sanitizeTamperedState,
    canPlayGame,
    recordGamePlayed,
    clearMeta,
  };
})();