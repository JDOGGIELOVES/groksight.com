/**
 * GrokSight — Progressive grid sizes (shared with React skins)
 */
const GridProgression = (() => {
  const LEVELS = [
    { id: '3x3', cols: 3, rows: 4, pairs: 6, label: '3×3', pairsLabel: '6 pairs', winsToUnlockNext: 3, nextId: '4x4', emoji: '🌱', flipDelay: 900, fastMatchMs: 1800 },
    { id: '4x4', cols: 4, rows: 4, pairs: 8, label: '4×4', pairsLabel: '8 pairs', winsToUnlockNext: 5, nextId: '5x5', emoji: '🚜', flipDelay: 850, fastMatchMs: 1700 },
    { id: '5x5', cols: 5, rows: 5, pairs: 12, label: '5×5', pairsLabel: '12 pairs', winsToUnlockNext: 5, nextId: '6x6', emoji: '🌾', flipDelay: 800, fastMatchMs: 1600 },
    { id: '6x6', cols: 6, rows: 6, pairs: 18, label: '6×6', pairsLabel: '18 pairs', winsToUnlockNext: 5, nextId: '7x7', emoji: '🏅', flipDelay: 750, fastMatchMs: 1500 },
    { id: '7x7', cols: 7, rows: 7, pairs: 24, label: '7×7', pairsLabel: '24 pairs', winsToUnlockNext: 5, nextId: '8x8', emoji: '🔥', flipDelay: 700, fastMatchMs: 1400 },
    { id: '8x8', cols: 8, rows: 8, pairs: 32, label: '8×8', pairsLabel: '32 pairs', winsToUnlockNext: null, nextId: null, emoji: '🏆', flipDelay: 650, fastMatchMs: 1300 },
  ];

  const BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
  const SELECT_KEY = 'gs-selected-grid';

  function getGridWins() {
    if (typeof Gamification === 'undefined') return {};
    return Gamification.loadState().gridWins || {};
  }

  function isUnlocked(levelId) {
    const idx = LEVELS.findIndex((l) => l.id === levelId);
    if (idx <= 0) return true;
    const wins = getGridWins();
    for (let i = 0; i < idx; i++) {
      const lv = LEVELS[i];
      const req = lv.winsToUnlockNext || 0;
      if ((wins[lv.id] || 0) < req) return false;
    }
    return true;
  }

  function getProgress(levelId) {
    const level = BY_ID[levelId];
    if (!level || level.winsToUnlockNext == null) return null;
    const wins = getGridWins()[levelId] || 0;
    const required = level.winsToUnlockNext;
    return {
      level,
      wins,
      required,
      remaining: Math.max(0, required - wins),
      complete: wins >= required,
      nextLevel: level.nextId ? BY_ID[level.nextId] : null,
    };
  }

  function getPlayableNextGrid(currentLevelId) {
    const progress = getProgress(currentLevelId);
    if (!progress || !progress.complete || !progress.nextLevel) return null;
    if (!isUnlocked(progress.nextLevel.id)) return null;
    return progress.nextLevel;
  }

  function getActiveProgress() {
    const unlocked = LEVELS.filter((l) => isUnlocked(l.id));
    for (let i = unlocked.length - 1; i >= 0; i--) {
      const p = getProgress(unlocked[i].id);
      if (p && !p.complete) return p;
    }
    return getProgress('8x8');
  }

  function getSelectedGridId() {
    const stored = localStorage.getItem(SELECT_KEY);
    if (stored && BY_ID[stored] && isUnlocked(stored)) return stored;
    return '3x3';
  }

  function setSelectedGridId(id) {
    if (BY_ID[id] && isUnlocked(id)) {
      localStorage.setItem(SELECT_KEY, id);
    }
  }

  function getLevel(levelId) {
    return BY_ID[levelId || getSelectedGridId()] || LEVELS[0];
  }

  function applyBoardClass(boardEl, level) {
    if (!boardEl || !level) return;
    boardEl.className = 'game-board';
    boardEl.classList.add(`grid-${level.cols}x${level.rows}`);
    boardEl.style.setProperty('--grid-cols', level.cols);
    boardEl.style.setProperty('--grid-rows', level.rows);
  }

  function recordGridWin(levelId) {
    if (typeof Gamification === 'undefined') return null;
    const s = Gamification.loadState();
    s.gridWins = s.gridWins || {};
    s.gridWins[levelId] = (s.gridWins[levelId] || 0) + 1;
    const lv = BY_ID[levelId];
    if (lv && lv.nextId && lv.winsToUnlockNext != null) {
      if (s.gridWins[levelId] >= lv.winsToUnlockNext && isUnlocked(lv.nextId)) {
        Gamification.saveState(s);
        return lv.nextId;
      }
    }
    Gamification.saveState(s);
    return null;
  }

  function xpTier(pairs) {
    if (pairs <= 6) return 'easy';
    if (pairs <= 12) return 'medium';
    return 'hard';
  }

  function renderSelector(container, options) {
    if (!container) return;
    const onPick = options && typeof options.onPick === 'function' ? options.onPick : null;
    const selected = getSelectedGridId();
    const active = getActiveProgress();
    let hint = '';
    if (active && active.nextLevel && !active.complete) {
      hint = `<p class="grid-progress-hint">Next unlock: <strong>${active.nextLevel.label}</strong> — win ${active.level.label} ${active.remaining} more time(s) (${active.wins}/${active.required})</p>`;
    } else if (active && active.complete && active.nextLevel) {
      hint = `<p class="grid-progress-hint unlocked">${active.nextLevel.label} unlocked!</p>`;
    }

    const selectedLevel = BY_ID[selected] || LEVELS[0];

    container.innerHTML = `
      ${hint}
      <p class="grid-progress-hint grid-play-hint">Tap an unlocked grid to start — matches Cosmic &amp; other realms.</p>
      <div class="grid-level-picker">
        ${LEVELS.map((lv) => {
          const unlocked = isUnlocked(lv.id);
          const prog = getProgress(lv.id);
          const sel = selected === lv.id;
          return `<button type="button" class="grid-level-btn ${sel ? 'selected' : ''} ${unlocked ? '' : 'locked'}" data-grid-id="${lv.id}" ${unlocked ? '' : 'disabled'} aria-label="${unlocked ? 'Play ' + lv.label : lv.label + ' locked'}">
            <span class="grid-level-emoji">${unlocked ? lv.emoji : '🔒'}</span>
            <span class="grid-level-name">${lv.label}</span>
            <span class="grid-level-pairs">${lv.pairsLabel}</span>
            ${unlocked ? '<span class="grid-level-play">Play →</span>' : ''}
            ${unlocked && prog && !prog.complete ? `<span class="grid-level-prog">${prog.wins}/${prog.required} → ${prog.nextLevel?.label || ''}</span>` : ''}
          </button>`;
        }).join('')}
      </div>
      <p class="grid-progress-hint grid-selected-hint">Selected: <strong>${selectedLevel.label}</strong> · ${selectedLevel.pairsLabel}</p>
    `;

    container.querySelectorAll('.grid-level-btn:not(.locked)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-grid-id');
        if (!id || !BY_ID[id] || !isUnlocked(id)) return;
        setSelectedGridId(id);
        if (onPick) {
          onPick(id);
          return;
        }
        renderSelector(container, options);
      });
    });
  }

  return {
    LEVELS,
    BY_ID,
    getLevel,
    getSelectedGridId,
    setSelectedGridId,
    isUnlocked,
    getProgress,
    getActiveProgress,
    getPlayableNextGrid,
    applyBoardClass,
    recordGridWin,
    xpTier,
    renderSelector,
  };
})();