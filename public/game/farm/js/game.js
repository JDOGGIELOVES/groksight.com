/**
 * GrokSight Animal Match — Core game logic
 */

const BASE_PAIR_SCORE = 100;

const state = {
  cards: [],
  flipped: [],
  matched: [],
  moves: 0,
  score: 0,
  multiplier: 1,
  fastMatches: 0,
  animalStreak: 0,
  peakAnimalStreak: 0,
  flipStartTime: 0,
  locked: false,
  lastShareText: '',
  lastShareData: null,
  level: null,
  gridCols: 4,
  gridRows: 4,
  totalPairs: 8,
  flipBackDelay: 800,
  fastMatchMs: 1800,
};

const elements = {
  titleScreen: document.getElementById('title-screen'),
  gameScreen: document.getElementById('game-screen'),
  gameBoard: document.getElementById('game-board'),
  levelBadge: document.getElementById('level-badge'),
  playBtn: document.getElementById('play-btn'),
  restartBtn: document.getElementById('restart-btn'),
  menuBtn: document.getElementById('menu-btn'),
  movesCount: document.getElementById('moves-count'),
  pairsCount: document.getElementById('pairs-count'),
  scoreCount: document.getElementById('score-count'),
  multiplierDisplay: document.getElementById('multiplier-display'),
  animalStreakCount: document.getElementById('animal-streak-count'),
  animalStreakEl: document.getElementById('animal-streak'),
  streakMeter: document.getElementById('streak-meter'),
  streakFill: document.getElementById('streak-fill'),
  streakEmoji: document.getElementById('streak-emoji'),
  sideAnimalsBarn: document.getElementById('side-animals-barn'),
  titleAnimalsBarn: document.getElementById('title-animals-barn'),
  titleStreakCount: document.getElementById('title-streak-count'),
  gamiPanel: document.getElementById('gami-panel'),
  gridProgressPanel: document.getElementById('grid-progress-panel'),
  flavorTipPanel: document.getElementById('flavor-tip-panel'),
  titleLeaderboard: document.getElementById('title-leaderboard-list'),
  winLeaderboard: document.getElementById('win-leaderboard-list'),
  winOverlay: document.getElementById('win-overlay'),
  winTitle: document.getElementById('win-title'),
  winRankBadge: document.getElementById('win-rank-badge'),
  winRankEmoji: document.getElementById('win-rank-emoji'),
  winRankTier: document.getElementById('win-rank-tier'),
  winRankDesc: document.getElementById('win-rank-desc'),
  winAnimalsBarn: document.getElementById('win-animals-barn'),
  finalMoves: document.getElementById('final-moves'),
  finalScore: document.getElementById('final-score'),
  finalAnimalStreak: document.getElementById('final-animal-streak'),
  finalDailyBonus: document.getElementById('final-daily-bonus'),
  finalMultiplier: document.getElementById('final-multiplier'),
  highScoreBadge: document.getElementById('high-score-badge'),
  playAgainBtn: document.getElementById('play-again-btn'),
  shareBtn: document.getElementById('share-btn'),
  settingsBtn: document.getElementById('settings-btn'),
  settingsPanel: document.getElementById('settings-panel'),
  closeSettings: document.getElementById('close-settings'),
  soundToggle: document.getElementById('sound-toggle'),
  musicStatus: document.getElementById('music-status'),
  musicToggleRow: document.getElementById('music-toggle-row'),
  volumeSlider: document.getElementById('volume-slider'),
  volumeLabel: document.getElementById('volume-label'),
  resetProgressBtn: document.getElementById('reset-progress'),
};

const STREAK_EMOJIS = ['🐣', '🐥', '🐔', '🐄', '🐴', '🔥'];

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function applyDifficulty() {
  state.level = Difficulty.getLevel();
  state.gridLevelId = state.level.id;
  state.gridCols = state.level.cols || state.level.gridCols;
  state.gridRows = state.level.rows || state.level.gridRows;
  state.totalPairs = state.level.pairs;
  state.flipBackDelay = state.level.flipDelay;
  state.fastMatchMs = state.level.fastMatchMs;
  Difficulty.applyBoardClass(elements.gameBoard, state.level);
  updateLevelBadge();
}

function updateLevelBadge() {
  if (!elements.levelBadge || !state.level) return;
  const prog = typeof GridProgression !== 'undefined' ? GridProgression.getProgress(state.gridLevelId) : null;
  const hint = prog && prog.nextLevel && !prog.complete
    ? ` · ${prog.remaining} to ${prog.nextLevel.label}`
    : '';
  elements.levelBadge.textContent = `${state.level.emoji} ${state.level.label} · ${state.level.pairsLabel || state.totalPairs + ' pairs'}${hint}`;
  elements.levelBadge.className = `level-badge level-${state.level.id}`;
}

function createDeck() {
  const pairCount = state.totalPairs;
  const pool = [];
  for (let i = 0; i < pairCount; i++) {
    pool.push(ANIMALS[i % ANIMALS.length]);
  }
  const pairs = pool;
  const deck = shuffle([...pairs, ...pairs]);
  return deck.map((animal, index) => ({
    id: index,
    animalId: animal.id,
    name: animal.name,
    emoji: animal.emoji,
    color: animal.color,
  }));
}

function createCardElement(card) {
  const animal = ANIMALS.find((a) => a.id === card.animalId);
  const svg = animal ? getAnimalSVG(animal) : card.emoji;

  const cardEl = document.createElement('div');
  cardEl.className = 'card';
  cardEl.dataset.cardId = card.id;
  cardEl.setAttribute('role', 'gridcell');
  cardEl.setAttribute('aria-label', 'Hidden card');

  const cardBackClass = typeof Gamification !== 'undefined' ? Gamification.getCardBackClass() : '';
  cardEl.innerHTML = `
    <div class="card-inner">
      <div class="card-face card-back"></div>
      <div class="card-face card-front ${cardBackClass}">
        ${svg}
        <span class="card-label">${card.name}</span>
      </div>
    </div>
  `;

  cardEl.addEventListener('click', () => handleCardClick(card.id));
  return cardEl;
}

function renderBoard() {
  elements.gameBoard.innerHTML = '';
  state.cards.forEach((card) => {
    elements.gameBoard.appendChild(createCardElement(card));
  });
}

function refreshAnimalsBarn() {
  Progress.renderAnimalsBarn(elements.sideAnimalsBarn);
  Progress.renderAnimalsBarn(elements.titleAnimalsBarn, { compact: true });
  Progress.renderAnimalsBarn(elements.winAnimalsBarn, { compact: true });
}

function refreshLeaderboards() {
  Leaderboard.render(elements.titleLeaderboard);
  Leaderboard.render(elements.winLeaderboard);
}

function refreshTitleStreak() {
  if (typeof Gamification !== 'undefined') {
    const gami = Gamification.getSnapshot();
    elements.titleStreakCount.textContent = gami.loginStreak || 0;
    return;
  }
  const { dailyCount } = Progress.loadStreak();
  elements.titleStreakCount.textContent = dailyCount;
}

function refreshGamiPanel() {
  if (typeof Gamification !== 'undefined' && elements.gamiPanel) {
    Gamification.renderTitlePanel(elements.gamiPanel);
  }
  if (typeof GridProgression !== 'undefined' && elements.gridProgressPanel) {
    GridProgression.renderSelector(elements.gridProgressPanel);
  }
  if (typeof FarmFlavor !== 'undefined' && elements.flavorTipPanel) {
    FarmFlavor.mountTipPanel(elements.flavorTipPanel);
  }
}

function updateAnimalStreakUI() {
  elements.animalStreakCount.textContent = state.animalStreak;
  elements.animalStreakEl.classList.toggle('streak-hot', state.animalStreak >= 3);
  elements.animalStreakEl.classList.toggle('streak-fire', state.animalStreak >= 5);

  const pct = Math.min((state.animalStreak / 10) * 100, 100);
  elements.streakFill.style.width = `${pct}%`;
  elements.streakMeter.setAttribute('aria-valuenow', state.animalStreak);
  elements.streakMeter.classList.toggle('streak-hot', state.animalStreak >= 3);

  const emojiIdx = Math.min(Math.floor(state.animalStreak / 2), STREAK_EMOJIS.length - 1);
  elements.streakEmoji.textContent = STREAK_EMOJIS[emojiIdx];
}

function updateStats() {
  elements.movesCount.textContent = state.moves;
  elements.pairsCount.textContent = `${state.matched.length / 2} / ${state.totalPairs}`;
  elements.scoreCount.textContent = state.score.toLocaleString();
  elements.multiplierDisplay.textContent = `${state.multiplier.toFixed(1)}×`;
  elements.multiplierDisplay.classList.toggle('multiplier-hot', state.multiplier >= 2);
  updateAnimalStreakUI();
}

function getCardElement(cardId) {
  return elements.gameBoard.querySelector(`[data-card-id="${cardId}"]`);
}

function flipCard(cardId, flipped) {
  const el = getCardElement(cardId);
  if (!el) return;
  el.classList.toggle('flipped', flipped);
  const card = state.cards.find((c) => c.id === cardId);
  el.setAttribute('aria-label', flipped ? card.name : 'Hidden card');
}

function setBoardLocked(locked) {
  state.locked = locked;
  elements.gameBoard.querySelectorAll('.card').forEach((el) => {
    if (!el.classList.contains('matched')) {
      el.classList.toggle('disabled', locked);
    }
  });
}

function showMultiplierPop(text) {
  const pop = document.createElement('div');
  pop.className = 'multiplier-pop';
  pop.textContent = text;
  elements.gameBoard.appendChild(pop);
  setTimeout(() => pop.remove(), 800);
}

function handleCardClick(cardId) {
  if (state.locked) return;
  if (state.flipped.includes(cardId)) return;
  if (state.matched.includes(cardId)) return;

  if (state.flipped.length === 0) {
    state.flipStartTime = Date.now();
  }

  flipCard(cardId, true);
  AnimalAudio.playFlipSound();
  state.flipped.push(cardId);

  if (state.flipped.length === 2) {
    state.moves++;
    updateStats();
    checkMatch();
  }
}

function checkMatch() {
  const [firstId, secondId] = state.flipped;
  const first = state.cards.find((c) => c.id === firstId);
  const second = state.cards.find((c) => c.id === secondId);
  const isMatch = first.animalId === second.animalId;

  if (isMatch) {
    handleMatch(firstId, secondId, first);
  } else {
    handleMismatch(firstId, secondId);
  }
}

function handleMatch(firstId, secondId, card) {
  const elapsed = Date.now() - state.flipStartTime;
  const isFast = elapsed < state.fastMatchMs;

  state.animalStreak++;
  if (state.animalStreak > state.peakAnimalStreak) {
    state.peakAnimalStreak = state.animalStreak;
  }

  if (isFast) {
    state.multiplier = Math.min(state.multiplier + 0.5, 5);
    state.fastMatches++;
    showMultiplierPop(`${state.multiplier.toFixed(1)}× FAST!`);
  } else {
    state.multiplier = Math.max(1, state.multiplier - 0.25);
  }

  if (state.animalStreak >= 3) {
    showMultiplierPop(`🐾 Streak ×${state.animalStreak}`);
  }
  let pairScore = Math.round(BASE_PAIR_SCORE * state.multiplier);
  pairScore += Progress.getAnimalStreakBonus(state.animalStreak);
  state.score += pairScore;

  Progress.recordMatch(card.animalId);
  refreshAnimalsBarn();

  state.matched.push(firstId, secondId);
  state.flipped = [];

  MatchParticles.burstFromCards(firstId, secondId, card.emoji);

  getCardElement(firstId)?.classList.add('matched');
  getCardElement(secondId)?.classList.add('matched');
  updateStats();

  const totalCards = state.gridCols * state.gridRows;
  if (state.matched.length === totalCards) {
    setTimeout(showWin, 600);
  }
}

function handleMismatch(firstId, secondId) {
  if (typeof FarmFlavor !== 'undefined') FarmFlavor.onMismatch();
  state.animalStreak = 0;
  updateAnimalStreakUI();
  setBoardLocked(true);

  setTimeout(() => {
    flipCard(firstId, false);
    flipCard(secondId, false);
    state.flipped = [];
    setBoardLocked(false);
  }, state.flipBackDelay);
}

function getWinRank() {
  const tiers = Difficulty.getRankTiers(state.totalPairs);
  for (const tier of tiers) {
    if (state.moves <= tier.movesMax) return tier;
  }
  return tiers[tiers.length - 1];
}

function buildShareData(rank, dailyBonus) {
  const { met, total } = Progress.getAnimalsProgress();
  return {
    title: rank.title,
    emoji: rank.emoji,
    rankLabel: rank.rank.toUpperCase(),
    score: state.score,
    moves: state.moves,
    animalStreak: state.peakAnimalStreak,
    levelLabel: state.level?.label || '',
    dailyBonus,
    animalsMet: met,
    animalsTotal: total,
  };
}

function showWin() {
  const rank = getWinRank();
  const prevHigh = Leaderboard.getHighScore();
  const { streak, dailyBonus } = Progress.recordWin(state.peakAnimalStreak);

  let gamiResult = null;
  if (typeof Gamification !== 'undefined') {
    gamiResult = Gamification.recordWin({
      skin: 'farm',
      moves: state.moves,
      pairs: state.totalPairs,
      gridLevelId: state.gridLevelId || state.level?.id || '3x3',
    });
    if (gamiResult?.newlyUnlockedGrid && typeof GridProgression !== 'undefined') {
      if (elements.gridProgressPanel) GridProgression.renderSelector(elements.gridProgressPanel);
      if (typeof FarmFlavor !== 'undefined') {
        const lv = GridProgression.BY_ID[gamiResult.newlyUnlockedGrid];
        if (lv) {
          const lore = FarmFlavor.gridUnlockLore(gamiResult.newlyUnlockedGrid, lv);
          FarmFlavor.showToast(lore.title, lore.sub, 'success');
        }
      }
    }
  }

  if (dailyBonus > 0) {
    state.score += dailyBonus;
  }

  const isNewHigh = state.score > prevHigh;
  Leaderboard.addEntry({
    score: state.score,
    moves: state.moves,
    rank: rank.rank,
  });

  elements.winTitle.textContent = rank.title;
  elements.winRankEmoji.textContent = rank.emoji;
  elements.winRankTier.textContent = rank.rank.toUpperCase();
  if (typeof FarmFlavor !== 'undefined' && gamiResult) {
    const flavor = FarmFlavor.onWin(gamiResult, state.moves);
    elements.winRankDesc.textContent = flavor.sub || rank.desc;
  } else {
    elements.winRankDesc.textContent = rank.desc;
  }
  elements.winRankBadge.className = `win-rank-badge rank-${rank.rank}`;

  elements.finalMoves.textContent = state.moves;
  elements.finalScore.textContent = state.score.toLocaleString();
  elements.finalAnimalStreak.textContent = state.peakAnimalStreak;
  elements.finalDailyBonus.textContent = dailyBonus > 0 ? `+${dailyBonus}` : '—';
  const gamiExtra = gamiResult
    ? gamiResult.rateLimited
      ? ' · hourly reward limit — play again later!'
      : ` · +${gamiResult.xpGained} XP · +${gamiResult.bongaGained} $BONGA${gamiResult.perfect ? ' · PERFECT' : ''}`
    : '';
  elements.finalMultiplier.textContent =
    `${state.fastMatches} fast matches · ${state.multiplier.toFixed(1)}× peak · ${streak.dailyCount}-day streak · ${state.level.label}${gamiExtra}`;

  elements.highScoreBadge.classList.toggle('hidden', !isNewHigh);

  state.lastShareData = buildShareData(rank, dailyBonus);
  state.lastShareText = ShareCard.buildXText(state.lastShareData);
  refreshAnimalsBarn();
  refreshLeaderboards();
  refreshTitleStreak();

  FarmCelebration.launch();
  Confetti.burst(1.2);

  setTimeout(() => elements.winOverlay.classList.remove('hidden'), 1200);
}

function hideWin() {
  elements.winOverlay.classList.add('hidden');
}

function showScreen(screen) {
  elements.titleScreen.classList.toggle('active', screen === 'title');
  elements.gameScreen.classList.toggle('active', screen === 'game');
  if (screen === 'title') {
    refreshTitleStreak();
    refreshLeaderboards();
  }
}

function resetState() {
  applyDifficulty();
  const { dailyCount } = Progress.loadStreak();
  const dailyMult = Progress.getDailyBonusMultiplier(dailyCount);

  state.cards = createDeck();
  state.flipped = [];
  state.matched = [];
  state.moves = 0;
  state.score = 0;
  state.multiplier = dailyMult;
  state.fastMatches = 0;
  state.animalStreak = 0;
  state.peakAnimalStreak = 0;
  state.flipStartTime = 0;
  state.locked = false;
}

async function startGame() {
  if (typeof Gamification !== 'undefined') {
    const rate = Gamification.canPlayGame();
    if (!rate.allowed) {
      window.alert(rate.reason || 'Please take a short break before playing again.');
      return;
    }
  }
  hideWin();
  if (Progress.isSoundEnabled()) {
    await AnimalAudio.init();
  }
  resetState();
  renderBoard();
  refreshAnimalsBarn();
  updateStats();
  if (typeof FarmFlavor !== 'undefined') FarmFlavor.onStart(state.level);
  showScreen('game');
}

function goToMenu() {
  hideWin();
  refreshAnimalsBarn();
  refreshLeaderboards();
  refreshTitleStreak();
  showScreen('title');
}

async function beginPlay() {
  if (typeof Gamification !== 'undefined') {
    const rate = Gamification.canPlayGame();
    if (!rate.allowed) {
      window.alert(rate.reason || 'Please take a short break before playing again.');
      return;
    }
  }
  if (Progress.isSoundEnabled()) {
    await AnimalAudio.unlock();
    updateMusicStatusUI();
    setTimeout(updateMusicStatusUI, 1600);
  }
  Tutorial.show(startGame);
}

async function handleShare() {
  if (!state.lastShareData) return;

  const originalHtml = elements.shareBtn.innerHTML;
  elements.shareBtn.textContent = 'Sharing…';
  elements.shareBtn.disabled = true;

  try {
    const result = await ShareCard.share(state.lastShareData);
    if (result.method === 'cancelled') return;
    elements.shareBtn.textContent = result.method === 'x-intent' ? 'Posted to X!' : 'Shared!';
  } catch {
    elements.shareBtn.textContent = 'Share failed';
  }

  setTimeout(() => {
    elements.shareBtn.innerHTML = originalHtml;
    elements.shareBtn.disabled = false;
  }, 2500);
}

function refreshAllUI() {
  refreshAnimalsBarn();
  refreshLeaderboards();
  refreshTitleStreak();
  refreshGamiPanel();
}

function updateMusicStatusUI() {
  const on = Progress.isSoundEnabled();
  const playing = AnimalAudio.isPlaying();

  elements.soundToggle.checked = on;
  elements.musicToggleRow?.classList.toggle('music-active', on);

  if (!elements.musicStatus) return;

  if (on && playing) {
    elements.musicStatus.textContent = '● PLAYING';
    elements.musicStatus.className = 'music-status music-playing';
  } else if (on) {
    elements.musicStatus.textContent = '● ON';
    elements.musicStatus.className = 'music-status music-on';
  } else {
    elements.musicStatus.textContent = '○ OFF';
    elements.musicStatus.className = 'music-status music-off';
  }
}

function openSettings() {
  elements.settingsPanel.classList.remove('hidden');
  const vol = Settings.getVolume();
  elements.volumeSlider.value = Settings.volumeToSlider(vol);
  elements.volumeLabel.textContent = `${Settings.volumeToSlider(vol)}%`;
  updateMusicStatusUI();
}

function closeSettings() {
  elements.settingsPanel.classList.add('hidden');
}

function handleResetProgress() {
  const confirmed = window.confirm(
    'Reset all game progress?\n\nThis clears streaks, animals met, and leaderboard. Your sound settings will be kept.'
  );
  if (!confirmed) return;

  Settings.resetProgress();
  closeSettings();
  refreshAllUI();
  refreshGamiPanel();
}

async function handleMusicToggle() {
  const on = elements.soundToggle.checked;
  Progress.setSoundEnabled(on);

  if (on) {
    await AnimalAudio.unlock();
  }

  updateMusicStatusUI();

  if (on && AnimalAudio.isPlaying()) {
    setTimeout(updateMusicStatusUI, 1600);
  }
}

function initSettings() {
  Settings.applySaved();

  const soundOn = Progress.isSoundEnabled();
  AnimalAudio.setEnabled(soundOn);
  updateMusicStatusUI();

  elements.soundToggle.addEventListener('change', handleMusicToggle);

  const vol = Settings.getVolume();
  elements.volumeSlider.value = Settings.volumeToSlider(vol);
  elements.volumeLabel.textContent = `${Settings.volumeToSlider(vol)}%`;

  elements.volumeSlider.addEventListener('input', () => {
    const sliderVal = parseInt(elements.volumeSlider.value, 10);
    Settings.setVolume(Settings.sliderToVolume(sliderVal));
    elements.volumeLabel.textContent = `${sliderVal}%`;
  });

  elements.resetProgressBtn.addEventListener('click', handleResetProgress);
}

elements.playBtn.addEventListener('click', beginPlay);
elements.restartBtn.addEventListener('click', startGame);
elements.menuBtn.addEventListener('click', goToMenu);
elements.playAgainBtn.addEventListener('click', startGame);
elements.shareBtn.addEventListener('click', handleShare);
elements.settingsBtn.addEventListener('click', openSettings);
elements.closeSettings.addEventListener('click', closeSettings);

elements.settingsPanel.addEventListener('click', (e) => {
  if (e.target === elements.settingsPanel) closeSettings();
});

Performance.init();
initSettings();
MatchParticles.init();
Confetti.init();
refreshAllUI();

window.addEventListener('gs-gami-update', () => {
  refreshTitleStreak();
  refreshGamiPanel();
});