/**
 * GrokSight Memory — Match particle burst effects
 */

const MatchParticles = (() => {
  let container = null;

  function init() {
    container = document.getElementById('particle-layer');
  }

  function getCardCenter(cardEl) {
    const board = cardEl.closest('.game-board');
    if (!board) return null;
    const cardRect = cardEl.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();
    return {
      x: cardRect.left + cardRect.width / 2 - boardRect.left,
      y: cardRect.top + cardRect.height / 2 - boardRect.top,
    };
  }

  function spawn(x, y, emoji) {
    if (!container) init();
    const board = document.getElementById('game-board');
    if (!board || !container) return;

    const scale = Performance.getParticleScale();
    const baseCount = 10 + Math.floor(Math.random() * 6);
    const count = Math.max(4, Math.floor(baseCount * scale));
    const emojiCount = scale < 0.5 ? 1 : 3;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'match-particle';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = (30 + Math.random() * 40) * (0.8 + scale * 0.2);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty('--dx', `${dx}px`);
      p.style.setProperty('--dy', `${dy}px`);
      p.style.animationDelay = `${Math.random() * 0.1}s`;

      if (i < emojiCount && emoji) {
        p.classList.add('match-particle-emoji');
        p.textContent = emoji;
      }

      container.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }

    if (scale >= 0.5) {
      const ring = document.createElement('div');
      ring.className = 'match-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      container.appendChild(ring);
      setTimeout(() => ring.remove(), 500);
    }
  }

  function burstFromCards(cardId1, cardId2, emoji) {
    const el1 = document.querySelector(`[data-card-id="${cardId1}"]`);
    const el2 = document.querySelector(`[data-card-id="${cardId2}"]`);
    if (!el1 || !el2) return;

    const c1 = getCardCenter(el1);
    const c2 = getCardCenter(el2);
    if (c1) spawn(c1.x, c1.y, emoji);
    if (c2 && Performance.getParticleScale() >= 0.5) spawn(c2.x, c2.y, null);
  }

  return { init, burstFromCards };
})();