/**
 * GrokSight Animal Match — Farm Streak & Animals Met
 */

const Progress = (() => {
  const STREAK_KEY = 'gs-truth-streak';
  const ANIMALS_KEY = 'gs-animals-met';
  const SOUND_KEY = 'gs-sound-enabled';
  const MASTER_THRESHOLD = 5;

  function getToday() {
    return new Date().toISOString().slice(0, 10);
  }

  function getYesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  function loadStreak() {
    try {
      return JSON.parse(localStorage.getItem(STREAK_KEY)) || {
        dailyCount: 0,
        lastPlayDate: null,
        bestAnimalStreak: 0,
        totalWins: 0,
      };
    } catch {
      return { dailyCount: 0, lastPlayDate: null, bestAnimalStreak: 0, totalWins: 0 };
    }
  }

  function saveStreak(data) {
    localStorage.setItem(STREAK_KEY, JSON.stringify(data));
  }

  function loadAnimalsMet() {
    try {
      const raw = JSON.parse(localStorage.getItem(ANIMALS_KEY));
      if (raw && !Array.isArray(raw) && typeof raw === 'object') {
        return raw;
      }
      return {};
    } catch {
      return {};
    }
  }

  function saveAnimalsMet(data) {
    localStorage.setItem(ANIMALS_KEY, JSON.stringify(data));
  }

  function isSoundEnabled() {
    return localStorage.getItem(SOUND_KEY) !== 'false';
  }

  function setSoundEnabled(enabled) {
    localStorage.setItem(SOUND_KEY, String(enabled));
    if (typeof AnimalAudio !== 'undefined') {
      AnimalAudio.setEnabled(enabled);
    }
  }

  function recordMatch(animalId) {
    const data = loadAnimalsMet();
    data[animalId] = (data[animalId] || 0) + 1;
    saveAnimalsMet(data);
    return data[animalId];
  }

  function recordWin(gameAnimalStreak) {
    const streak = loadStreak();
    const today = getToday();
    let dailyBonus = 0;
    let streakExtended = false;

    if (streak.lastPlayDate !== today) {
      if (streak.lastPlayDate === getYesterday()) {
        streak.dailyCount += 1;
        streakExtended = true;
      } else {
        streak.dailyCount = 1;
      }
      streak.lastPlayDate = today;
      dailyBonus = streak.dailyCount * 100;
    }

    streak.totalWins += 1;
    if (gameAnimalStreak > (streak.bestAnimalStreak || 0)) {
      streak.bestAnimalStreak = gameAnimalStreak;
    }

    saveStreak(streak);
    return { streak, dailyBonus, streakExtended };
  }

  function getMasteryLevel(count) {
    if (!count) return 0;
    if (count >= MASTER_THRESHOLD) return 3;
    if (count >= 3) return 2;
    return 1;
  }

  function getAnimalsProgress() {
    const data = loadAnimalsMet();
    const animals = (typeof ANIMALS !== 'undefined' ? ANIMALS : []).map((a) => ({
      id: a.id,
      emoji: a.emoji,
      name: a.name,
      count: data[a.id] || 0,
      level: getMasteryLevel(data[a.id] || 0),
    }));
    const met = animals.filter((a) => a.count > 0).length;
    return { animals, met, total: animals.length, data };
  }

  function renderAnimalsBarn(container, { compact = false } = {}) {
    if (!container) return;
    const { animals, met, total } = getAnimalsProgress();

    const badges = animals.map((a) => {
      const cls = ['animal-badge'];
      if (a.count > 0) cls.push('met');
      if (a.level >= 3) cls.push('mastered');
      const title = a.count > 0 ? `${a.name}: ${a.count} matches` : `${a.name}: not met yet`;
      return `<span class="${cls.join(' ')}" title="${title}">${a.emoji}</span>`;
    }).join('');

    const label = compact ? 'Animals Met' : 'Your Barnyard';
    container.innerHTML = `
      <p class="animals-barn-label">${label}</p>
      <div class="animals-barn-grid">${badges}</div>
      <p class="animals-barn-count">${met} / ${total} animals discovered</p>
    `;
  }

  function getDailyBonusMultiplier(dailyCount) {
    return 1 + Math.min(dailyCount * 0.05, 0.5);
  }

  function getAnimalStreakBonus(streak) {
    if (streak < 3) return 0;
    return Math.min(streak * 10, 80);
  }

  return {
    loadStreak,
    recordMatch,
    recordWin,
    getAnimalsProgress,
    renderAnimalsBarn,
    getDailyBonusMultiplier,
    getAnimalStreakBonus,
    isSoundEnabled,
    setSoundEnabled,
    MASTER_THRESHOLD,
  };
})();