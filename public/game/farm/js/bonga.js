/**
 * GrokSight Memory — $BONGA reward system (local / placeholder)
 */

const Bonga = (() => {
  const STORAGE_KEY = 'gs-bonga-wallet';
  const MIN_REWARD = 5;
  const MAX_REWARD = 20;

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        balance: 12,
        pending: 0,
        lifetimeEarned: 12,
        claimed: false,
      };
    } catch {
      return { balance: 12, pending: 0, lifetimeEarned: 12, claimed: false };
    }
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function calculateReward({ score, peakTruthStreak, dailyCount, rank }) {
    let amount = MIN_REWARD;
    amount += Math.min(6, Math.floor(score / 250));
    amount += Math.min(4, Math.floor(peakTruthStreak / 2));
    amount += Math.min(3, dailyCount);

    const rankBonus = { legendary: 5, epic: 3, great: 2, good: 0 };
    amount += rankBonus[rank] || 0;

    return Math.min(MAX_REWARD, Math.max(MIN_REWARD, amount));
  }

  function awardPending(amount) {
    const wallet = load();
    wallet.pending += amount;
    wallet.lifetimeEarned += amount;
    save(wallet);
    return wallet;
  }

  function claim() {
    const wallet = load();
    if (wallet.pending <= 0) return { wallet, claimed: 0 };

    const claimed = wallet.pending;
    wallet.balance += claimed;
    wallet.pending = 0;
    save(wallet);
    return { wallet, claimed };
  }

  function getWallet() {
    return load();
  }

  function format(amount) {
    return amount.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }

  return {
    calculateReward,
    awardPending,
    claim,
    getWallet,
    format,
    MIN_REWARD,
    MAX_REWARD,
  };
})();