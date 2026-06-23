/**
 * GrokSight — Shared gamification (cross-skin localStorage)
 * Mirrors lib/gamification in the Next.js app.
 */

const Gamification = (() => {
  const STORAGE_KEY = 'gs-gamification';
  const ALL_SKINS = ['cosmic', 'farm', 'cyberpunk', 'ocean', 'dino', 'safari'];

  const ACHIEVEMENTS = [
    { id: 'first_win', title: 'First Connection', icon: '🎯', hidden: false },
    { id: 'first_perfect', title: 'First Perfect Game', icon: '💎', hidden: false },
    { id: 'seven_day_streak', title: '7 Day Streak', icon: '🔥', hidden: false },
    { id: 'hundred_matches', title: '100 Matches', icon: '🏅', hidden: false },
    { id: 'all_themes_mastered', title: 'All Themes Mastered', icon: '🌐', hidden: false },
    { id: 'perfect_every_skin', title: 'Perfect in Every Skin', icon: '👑', hidden: false },
    { id: 'level_10', title: 'Memory Master', icon: '🧠', hidden: false },
    { id: 'fifty_wins', title: 'Dedicated Player', icon: '⭐', hidden: false },
    { id: 'farm_champion', title: 'Farm Champion', icon: '🌾', hidden: true },
    { id: 'cosmic_explorer', title: 'Cosmic Explorer', icon: '🚀', hidden: true },
  ];

  const CARD_BACKS = {
    default: { name: 'Classic', cssClass: '' },
    ember: { name: 'Ember Core', cssClass: 'gs-cardback-ember' },
    neon: { name: 'Neon Pulse', cssClass: 'gs-cardback-neon' },
    aurora: { name: 'Aurora Veil', cssClass: 'gs-cardback-aurora' },
    void: { name: 'Void Lattice', cssClass: 'gs-cardback-void' },
    golden: { name: 'Golden Streak', cssClass: 'gs-cardback-golden' },
    holo: { name: 'Holo Mastery', cssClass: 'gs-cardback-holo' },
    legendary: { name: 'Legendary Perfect', cssClass: 'gs-cardback-legendary' },
    prism: { name: 'Prism Shard', cssClass: 'gs-cardback-prism' },
    plasma: { name: 'Plasma Grid', cssClass: 'gs-cardback-plasma' },
    midnight: { name: 'Midnight Bloom', cssClass: 'gs-cardback-midnight' },
    bonga_coin: { name: 'BONGA Crest', cssClass: 'gs-cardback-bonga-coin' },
  };

  const LEVEL_UNLOCKS = [
    { level: 2, cardBackId: 'ember' },
    { level: 5, cardBackId: 'neon' },
    { level: 8, cardBackId: 'aurora' },
    { level: 12, cardBackId: 'void' },
  ];

  const DIFFICULTY_XP = { easy: 35, medium: 55, hard: 80, beginner: 35, farmer: 55, master: 80 };

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function yesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  function defaultState() {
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
      bongaBurned: 0,
      bongaSpent: 0,
      ownedNftIds: [],
      unlockedWinAnimations: [],
      selectedWinAnimation: 'default',
      unlockedThemes: [],
      activeBoosters: {},
      gridWins: {},
      totalDailyClaims: 0,
    };
  }

  function normalizeState(raw) {
    return {
      ...defaultState(),
      ...raw,
      unlockedCardBacks: ['default'].concat(raw.unlockedCardBacks || []).filter((v, i, a) => a.indexOf(v) === i),
      achievementsUnlocked: raw.achievementsUnlocked || [],
      winsBySkin: raw.winsBySkin || {},
      perfectBySkin: raw.perfectBySkin || {},
      ownedNftIds: raw.ownedNftIds || [],
      unlockedWinAnimations: raw.unlockedWinAnimations || [],
      selectedWinAnimation: raw.selectedWinAnimation || 'default',
      unlockedThemes: raw.unlockedThemes || [],
      activeBoosters: raw.activeBoosters || {},
      bongaBurned: raw.bongaBurned || 0,
      bongaSpent: raw.bongaSpent || 0,
    gridWins: raw.gridWins || {},
    };
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!raw) return defaultState();
      let state;
      if (typeof Security !== 'undefined') {
        const unwrapped = Security.unwrapFromStorage(raw);
        state = normalizeState(unwrapped || raw);
      } else {
        state = normalizeState(raw);
      }
      if (typeof BurnLedger !== 'undefined' && BurnLedger.reconcileBurnTotals(state)) {
        saveState(state);
      }
      return state;
    } catch {
      return defaultState();
    }
  }

  function saveState(state) {
    const payload = typeof Security !== 'undefined' ? Security.wrapForStorage(state) : state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent('gs-gami-update', { detail: state }));
  }

  function xpRequiredForLevel(level) {
    if (level <= 1) return 0;
    return Math.floor(120 * Math.pow(level - 1, 1.45));
  }

  function levelFromXp(xp) {
    let level = 1;
    while (xp >= xpRequiredForLevel(level + 1)) {
      level += 1;
      if (level > 99) break;
    }
    return level;
  }

  function xpProgress(xp, level) {
    const cur = xpRequiredForLevel(level);
    const next = xpRequiredForLevel(level + 1);
    const span = Math.max(1, next - cur);
    const current = Math.max(0, xp - cur);
    return { current, required: span, progress: Math.min(100, Math.floor((current / span) * 100)) };
  }

  function themeBoost(level) {
    return 1 + Math.min(0.4, (level - 1) * 0.02);
  }

  function dailyPoints(streakDay) {
    const day = Math.max(1, Math.min(streakDay, 7));
    if (day === 1) return 50;
    return 50 + (day - 1) * 75;
  }

  function syncLevelUnlocks(state) {
    state.level = levelFromXp(state.xp);
    LEVEL_UNLOCKS.forEach(({ level, cardBackId }) => {
      if (state.level >= level && state.unlockedCardBacks.indexOf(cardBackId) === -1) {
        state.unlockedCardBacks.push(cardBackId);
      }
    });
  }

  function evaluateAchievements(state) {
    const unlocked = new Set(state.achievementsUnlocked);
    const checks = [
      ['first_win', state.totalWins >= 1],
      ['first_perfect', state.perfectGames >= 1],
      ['seven_day_streak', state.bestLoginStreak >= 7],
      ['fifty_wins', state.totalWins >= 50],
      ['hundred_matches', state.totalWins >= 100],
      ['all_themes_mastered', ALL_SKINS.every((s) => (state.winsBySkin[s] || 0) >= 1)],
      ['perfect_every_skin', ALL_SKINS.every((s) => (state.perfectBySkin[s] || 0) >= 1)],
      ['level_10', state.level >= 10],
      ['farm_champion', (state.winsBySkin.farm || 0) >= 25],
      ['cosmic_explorer', (state.winsBySkin.cosmic || 0) >= 25],
    ];
    const newly = [];
    checks.forEach(([id, met]) => {
      if (met && !unlocked.has(id)) {
        newly.push(id);
        state.achievementsUnlocked.push(id);
      }
    });
    return newly;
  }

  function canClaimDaily(state) {
    return state.lastDailyClaimDate !== today();
  }

  function previewDaily(state) {
    const s = state || loadState();
    let streakDay = s.loginStreak;
    if (canClaimDaily(s)) {
      streakDay = s.lastDailyClaimDate === yesterday() ? s.loginStreak + 1 : 1;
    }
    const day = Math.max(1, streakDay);
    const points = dailyPoints(day);
    return {
      points,
      xp: Math.floor(points * 0.6),
      bonga: Math.floor(points * 0.4),
      streakDay: day,
    };
  }

  function claimDaily() {
    const s = loadState();
    const t = today();
    if (s.lastDailyClaimDate === t) {
      return { alreadyClaimed: true, streak: s.loginStreak, points: 0, xp: 0, bonga: 0, newAchievements: [] };
    }
    if (s.lastDailyClaimDate === yesterday()) s.loginStreak += 1;
    else s.loginStreak = 1;
    s.bestLoginStreak = Math.max(s.bestLoginStreak, s.loginStreak);
    s.lastDailyClaimDate = t;
    s.totalDailyClaims += 1;
    const points = dailyPoints(s.loginStreak);
    const xp = Math.floor(points * 0.6);
    const bonga = Math.floor(points * 0.4);
    s.bongaBalance += bonga;
    s.xp += xp;
    syncLevelUnlocks(s);
    const newIds = evaluateAchievements(s);
    saveState(s);
    return { alreadyClaimed: false, streak: s.loginStreak, points, xp, bonga, newAchievements: newIds };
  }

  function recordWin({ skin, moves, pairs, gridLevelId, difficulty, score }) {
    if (typeof Security !== 'undefined') {
      const rate = Security.canPlayGame();
      if (!rate.allowed) {
        return {
          xpGained: 0,
          bongaGained: 0,
          perfect: moves <= pairs,
          rateLimited: true,
          newAchievements: [],
          level: loadState().level,
        };
      }
      Security.recordGamePlayed();
    }

    const s = loadState();
    const perfect = moves <= pairs;
    const diffKey = difficulty || (typeof GridProgression !== 'undefined' ? GridProgression.xpTier(pairs) : 'easy');
    const diffXp = DIFFICULTY_XP[diffKey] || 35;

    const penaltyMult =
      typeof GameHistory !== 'undefined' ? GameHistory.penaltyMultiplier() : 1;

    const xpGained = Math.floor((diffXp + (perfect ? 45 : 0) + Math.min(30, s.loginStreak * 4)) * themeBoost(s.level));
    const bongaGained = Math.floor((25 + diffXp * 0.5 + (perfect ? 40 : 0)) * penaltyMult);
    s.totalWins += 1;
    s.winsBySkin[skin] = (s.winsBySkin[skin] || 0) + 1;
    if (perfect) {
      s.perfectGames += 1;
      s.perfectBySkin[skin] = (s.perfectBySkin[skin] || 0) + 1;
    }
    s.bongaBalance += bongaGained;
    s.xp += xpGained;
    syncLevelUnlocks(s);
    let newlyUnlockedGrid = null;
    if (gridLevelId) {
      s.gridWins = s.gridWins || {};
      s.gridWins[gridLevelId] = (s.gridWins[gridLevelId] || 0) + 1;
      const lv = typeof GridProgression !== 'undefined' ? GridProgression.BY_ID[gridLevelId] : null;
      if (lv && lv.nextId && lv.winsToUnlockNext != null && s.gridWins[gridLevelId] >= lv.winsToUnlockNext) {
        newlyUnlockedGrid = lv.nextId;
      }
    }
    const newIds = evaluateAchievements(s);
    saveState(s);
    return {
      xpGained,
      bongaGained,
      perfect,
      newAchievements: newIds,
      level: s.level,
      newlyUnlockedGrid,
      suspiciousActivity:
        typeof GameHistory !== 'undefined' && GameHistory.checkForSuspiciousActivity(),
      rewardPenaltyApplied: penaltyMult < 1,
    };
  }

  function getCardBackClass() {
    const s = loadState();
    const def = CARD_BACKS[s.selectedCardBack] || CARD_BACKS.default;
    return def.cssClass || '';
  }

  function applyCardBacksToBoard() {
    const cls = getCardBackClass();
    document.querySelectorAll('.card-front').forEach((el) => {
      el.classList.forEach((c) => {
        if (c.startsWith('gs-cardback-')) el.classList.remove(c);
      });
      if (cls) el.classList.add(cls);
    });
  }

  function persistSyncUnlocks(state) {
    const unlocksBefore = state.unlockedCardBacks.length;
    const levelBefore = state.level;
    syncLevelUnlocks(state);
    if (state.unlockedCardBacks.length > unlocksBefore || state.level !== levelBefore) {
      saveState(state);
    }
    return state;
  }

  function renderTitlePanel(container) {
    if (!container) return;
    const s = persistSyncUnlocks(loadState());
    const preview = previewDaily(s);
    const prog = xpProgress(s.xp, s.level);
    const canClaim = canClaimDaily(s);
    const trophyCount = s.achievementsUnlocked.length;

    container.innerHTML = `
      <div class="gami-tabs">
        <button type="button" class="gami-tab active" data-gami-tab="play">🎮 Progress</button>
        <button type="button" class="gami-tab" data-gami-tab="shop">🛒 Shop</button>
        <button type="button" class="gami-tab" data-gami-tab="trophies">🏆 Trophies</button>
      </div>
      <div class="gami-tab-panel" data-panel="play">
        <div class="gami-level-row">
          <span class="gami-level-badge">LVL ${s.level}</span>
          <span class="gami-xp">${s.xp.toLocaleString()} XP</span>
        </div>
        <div class="gami-xp-track"><div class="gami-xp-fill" style="width:${prog.progress}%"></div></div>
        <div class="gami-stats-row">
          <span>${s.totalWins} wins</span>
          <span>${s.bongaBalance.toLocaleString()} $BONGA</span>
          <span>${(s.bongaBurned || 0).toLocaleString()} burned</span>
        </div>
        <div class="gami-daily">
          <div class="gami-daily-head">
            <span>🔥 ${s.loginStreak}-day streak</span>
            <span>${canClaim ? preview.points + ' pts' : 'Claimed ✓'}</span>
          </div>
          <button type="button" id="gami-claim-btn" class="btn-secondary gami-claim-btn" ${canClaim ? '' : 'disabled'}>
            ${canClaim ? `Claim +${preview.bonga} $BONGA · +${preview.xp} XP` : 'Come back tomorrow!'}
          </button>
        </div>
      </div>
      <div class="gami-tab-panel hidden" data-panel="shop">
        <div id="gami-shop-panel" class="gami-shop-wrap"></div>
      </div>
      <div class="gami-tab-panel hidden" data-panel="trophies">
        <div class="gami-trophy-grid">
          ${ACHIEVEMENTS.map((a) => {
            const unlocked = s.achievementsUnlocked.indexOf(a.id) !== -1;
            const title = unlocked || !a.hidden ? a.title : 'Secret Trophy';
            return `<div class="gami-trophy ${unlocked ? 'unlocked' : ''}">
              <span class="gami-trophy-icon">${unlocked ? a.icon : a.hidden ? '❓' : '🔒'}</span>
              <span class="gami-trophy-title">${title}</span>
            </div>`;
          }).join('')}
        </div>
        <p class="gami-trophy-count">${trophyCount}/${ACHIEVEMENTS.length} unlocked</p>
      </div>
    `;

    container.querySelectorAll('.gami-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.gami-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.getAttribute('data-gami-tab');
        container.querySelectorAll('.gami-tab-panel').forEach((p) => {
          p.classList.toggle('hidden', p.getAttribute('data-panel') !== tab);
        });
        if (tab === 'shop' && typeof BongaShop !== 'undefined') {
          BongaShop.renderPanel(container.querySelector('#gami-shop-panel'));
        }
      });
    });

    const claimBtn = container.querySelector('#gami-claim-btn');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        const result = claimDaily();
        if (!result.alreadyClaimed) renderTitlePanel(container);
      });
    }
  }

  function getSnapshot() {
    const s = loadState();
    syncLevelUnlocks(s);
    return s;
  }

  function canPlayGame() {
    if (typeof Security !== 'undefined') return Security.canPlayGame();
    return { allowed: true, gamesThisHour: 0, remaining: 50 };
  }

  return {
    loadState,
    saveState,
    claimDaily,
    recordWin,
    previewDaily,
    canClaimDaily,
    canPlayGame,
    getCardBackClass,
    applyCardBacksToBoard,
    renderTitlePanel,
    getSnapshot,
    ACHIEVEMENTS,
  };
})();