/**
 * GrokSight Animal Match — Grid difficulty (4x4 → 6x6)
 */

const Difficulty = (() => {
  const LEVELS = [
    {
      id: 'beginner',
      gridCols: 4,
      gridRows: 4,
      pairs: 8,
      flipDelay: 900,
      fastMatchMs: 1800,
      label: 'Barnyard Beginner',
      emoji: '🌱',
    },
    {
      id: 'farmer',
      gridCols: 5,
      gridRows: 4,
      pairs: 10,
      flipDelay: 800,
      fastMatchMs: 1600,
      label: 'Happy Farmer',
      emoji: '🚜',
    },
    {
      id: 'master',
      gridCols: 6,
      gridRows: 6,
      pairs: 18,
      flipDelay: 700,
      fastMatchMs: 1400,
      label: 'Farm Master',
      emoji: '🏆',
    },
  ];

  function getLevel(totalWins = 0) {
    if (totalWins < 3) return LEVELS[0];
    if (totalWins < 10) return LEVELS[1];
    return LEVELS[2];
  }

  function getRankTiers(totalPairs) {
    return [
      { rank: 'legendary', emoji: '🏆', title: 'Perfect Farmer!', desc: 'Grok is amazed — every animal found first try!', movesMax: totalPairs },
      { rank: 'epic', emoji: '🌟', title: 'Super Farmer!', desc: 'The barnyard throws a party in your honor.', movesMax: totalPairs + 2 },
      { rank: 'great', emoji: '🐄', title: 'Great Rancher!', desc: 'The animals are impressed.', movesMax: totalPairs + 5 },
      { rank: 'good', emoji: '👍', title: 'Nice Work!', desc: 'Grok says keep practicing, partner!', movesMax: Infinity },
    ];
  }

  function applyBoardClass(boardEl, level) {
    if (!boardEl) return;
    boardEl.className = 'game-board';
    boardEl.classList.add(`grid-${level.gridCols}x${level.gridRows}`);
    boardEl.style.setProperty('--grid-cols', level.gridCols);
    boardEl.style.setProperty('--grid-rows', level.gridRows);
  }

  return { getLevel, getRankTiers, applyBoardClass, LEVELS };
})();