/**
 * GrokSight Animal Match — Win celebration
 */

const FarmCelebration = (() => {
  const CELEBRATE_ANIMALS = ['🐄', '🐕', '🐈', '🐷', '🐔', '🐑', '🐴', '🦆', '🐰', '🐸'];

  function launch(container) {
    if (!container) container = document.body;
    const overlay = document.createElement('div');
    overlay.className = 'farm-celebration';
    overlay.innerHTML = `
      <div class="celebration-grok">
        <span class="grok-avatar">🤖👨‍🌾</span>
        <p class="grok-cheer">Grok says: "Outstanding farming!"</p>
      </div>
    `;

    const count = Performance?.isLowEnd?.() ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'celebration-animal';
      el.textContent = CELEBRATE_ANIMALS[i % CELEBRATE_ANIMALS.length];
      el.style.setProperty('--start-x', `${10 + Math.random() * 80}%`);
      el.style.setProperty('--delay', `${Math.random() * 0.5}s`);
      el.style.setProperty('--bounce', `${0.8 + Math.random() * 0.6}`);
      overlay.appendChild(el);
    }

    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 3500);
  }

  return { launch };
})();