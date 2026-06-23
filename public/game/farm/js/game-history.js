/**
 * GrokSight — Game history + suspicious perfect-game detection
 *
 * Usage:
 *   GameHistory.recordGame(totalMoves, matchedPairs, isPerfectGame, finalScore);
 *   if (GameHistory.checkForSuspiciousActivity()) { ... }
 */
const GameHistory = (() => {
  const LIMITS = {
    MAX_HISTORY: 20,
    SUSPICION_WINDOW: 10,
    PERFECT_THRESHOLD: 5,
    FLAG_DURATION_MS: 24 * 60 * 60 * 1000,
    PENALTY_MULTIPLIER: 0.25,
  };

  const SUSPICIOUS_MESSAGE = 'Too many perfect games recently. Take a break!';

  const STORAGE_KEY = 'gs-game-history';
  const SUSPICION_KEY = 'gs-suspicion-until';

  function hashMoves(moves, pairs, score, timestamp) {
    const payload = `gs-moves-v1:${moves}:${pairs}:${score}:${timestamp}`;
    let hash = 5381;
    for (let i = 0; i < payload.length; i++) {
      hash = ((hash << 5) + hash) ^ payload.charCodeAt(i);
    }
    return (hash >>> 0).toString(36).padStart(7, '0').slice(0, 16);
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function save(history) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }

  function getSuspicionUntil() {
    const raw = Number(localStorage.getItem(SUSPICION_KEY) || 0);
    return Number.isFinite(raw) ? raw : 0;
  }

  function setSuspicionUntil(untilMs) {
    localStorage.setItem(SUSPICION_KEY, String(untilMs));
  }

  function isFlagged() {
    return Date.now() < getSuspicionUntil();
  }

  function penaltyMultiplier() {
    return isFlagged() ? LIMITS.PENALTY_MULTIPLIER : 1;
  }

  function analyzeHistory(history) {
    const recent = history.slice(0, LIMITS.SUSPICION_WINDOW);
    const perfectCount = recent.filter((g) => g.isPerfect).length;
    return {
      suspicious: perfectCount >= LIMITS.PERFECT_THRESHOLD,
      perfectCount,
    };
  }

  /** Returns true if claims should be blocked or warned. */
  function checkForSuspiciousActivity() {
    if (isFlagged()) return true;
    return analyzeHistory(load()).suspicious;
  }

  function recordGame(moves, pairsMatched, isPerfect, score, skin) {
    const timestamp = Date.now();
    const record = {
      timestamp,
      moves,
      pairsMatched,
      isPerfect,
      score,
      skin: skin || 'farm',
      hash: hashMoves(moves, pairsMatched, score, timestamp),
    };

    const history = load();
    history.unshift(record);
    if (history.length > LIMITS.MAX_HISTORY) history.length = LIMITS.MAX_HISTORY;
    save(history);

    const check = analyzeHistory(history);
    if (check.suspicious) {
      setSuspicionUntil(Date.now() + LIMITS.FLAG_DURATION_MS);
      console.warn(
        `[GrokSight] Suspicious activity: ${check.perfectCount} perfect games in last ${LIMITS.SUSPICION_WINDOW}. Rewards reduced for 24h.`
      );
    }

    return { record, suspicious: check.suspicious, perfectCountInWindow: check.perfectCount };
  }

  function estimateScore(moves, pairs, isPerfect) {
    const base = Math.max(0, pairs * 120 - moves * 5);
    return base + (isPerfect ? 200 : 0);
  }

  function clear() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SUSPICION_KEY);
  }

  return {
    LIMITS,
    SUSPICIOUS_MESSAGE,
    load,
    recordGame,
    checkForSuspiciousActivity,
    isFlagged,
    penaltyMultiplier,
    estimateScore,
    clear,
  };
})();