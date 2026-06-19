/**
 * GrokSight Animal Match — Grid difficulty (delegates to GridProgression)
 */
const Difficulty = (() => {
  function getLevel() {
    if (typeof GridProgression !== 'undefined') {
      return GridProgression.getLevel(GridProgression.getSelectedGridId());
    }
    return { id: '4x4', gridCols: 4, gridRows: 4, pairs: 8, flipDelay: 800, fastMatchMs: 1600, label: '4×4', emoji: '🌱' };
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
    if (typeof GridProgression !== 'undefined') {
      GridProgression.applyBoardClass(boardEl, level);
      return;
    }
    if (!boardEl || !level) return;
    boardEl.className = 'game-board';
    boardEl.classList.add(`grid-${level.gridCols || level.cols}x${level.gridRows || level.rows}`);
  }

  return { getLevel, getRankTiers, applyBoardClass, LEVELS: GridProgression?.LEVELS || [] };
})();