/**
 * GrokSight Animal Match — Local leaderboard (top 5)
 */

const Leaderboard = (() => {
  const STORAGE_KEY = 'gs-leaderboard';
  const MAX_ENTRIES = 5;

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function save(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function addEntry({ score, moves, rank }) {
    const entries = load();
    entries.push({
      score,
      moves,
      rank,
      date: new Date().toISOString(),
    });
    entries.sort((a, b) => b.score - a.score);
    const trimmed = entries.slice(0, MAX_ENTRIES);
    save(trimmed);
    return trimmed;
  }

  function getTop() {
    return load();
  }

  function getHighScore() {
    const entries = load();
    return entries.length ? entries[0].score : 0;
  }

  function isNewHighScore(score) {
    const entries = load();
    return entries.length < MAX_ENTRIES || score > entries[entries.length - 1].score;
  }

  function render(container) {
    if (!container) return;
    const entries = getTop();

    if (!entries.length) {
      container.innerHTML = '<p class="lb-empty">No runs yet — be the first farmer!</p>';
      return;
    }

    const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
    container.innerHTML = entries.map((e, i) => `
      <div class="lb-row${i === 0 ? ' lb-top' : ''}">
        <span class="lb-rank">${medals[i]}</span>
        <span class="lb-score">${e.score.toLocaleString()}</span>
        <span class="lb-moves">${e.moves} moves · ${e.rank}</span>
      </div>
    `).join('');
  }

  return { addEntry, getTop, getHighScore, isNewHighScore, render, MAX_ENTRIES };
})();