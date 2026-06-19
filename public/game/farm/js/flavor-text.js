/**
 * GrokSight Farm — Grok & Bonga flavor text
 */
const FarmFlavor = (() => {
  const SKIN = 'farm';

  const TIPS = [
    { grok: 'Animal Streaks reward patience — the goats approve of rhythm.', bonga: 'Goats approve of everything if you have carrots.' },
    { text: 'The barn remembers kind flippers. The trough remembers generous winners.' },
    { bonga: 'Sir Clucks-a-Lot is watching your streak.', grok: 'He is always watching.' },
    { text: 'Daily eggs spawn at the Chicken Coop Vault. Bonga hid bonus coins in three of them. Probably.' },
    { grok: 'Farm is the soft landing after cosmic velocity. Breathe here.', bonga: 'And snack here.' },
    { text: 'Perfect games may trigger the Harvest Moon Jackpot. Grok dances. Bonga counts tips.' },
  ];

  const START = [
    { grok: 'Barnyard grid online. Animal Streak meter: hungry.', bonga: 'Ducks are ready. Trough is thirsty.' },
    { text: 'Visit the farmyard — Grok brought the hat, Bonga brought the chaos.' },
  ];

  const WIN = [
    { bonga: 'Harvest complete! The barn throws confetti hay.', grok: 'Animal Streak archived with pride.' },
    { text: 'Sir Clucks-a-Lot approves this clearing time.' },
    { grok: 'Perfect farmers tip the hat. You earned the tip.' },
  ];

  const MISMATCH = [
    { bonga: 'Those weren\'t twins. The goats judged silently.', grok: 'Animal Streak reset — barn still believes in you.' },
    { text: 'Mismatches are mud on boots. Wipe and continue.' },
  ];

  const GRID_UNLOCK = {
    '4x4': { bonga: 'The barn expanded overnight!', grok: 'Fair county fair rules apply.' },
    '5x5': { text: 'Hayfield terraces unlocked — more animals auditioned.' },
    '6x6': { bonga: 'Whole county fair mode!', grok: 'Trough treasury reinforced.' },
    '7x7': { text: 'Barn cathedral scale — Grok\'s hat stays on.' },
    '8x8': { bonga: 'Harvest Moon Jackpot territory!', grok: 'Perfect runs may make Grok dance.' },
  };

  let mismatchCount = 0;
  let tipIndex = 0;
  let tipTimer = null;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function format(line) {
    if (line.text) return { title: line.text, sub: null };
    if (line.grok && line.bonga) return { title: line.grok, sub: line.bonga };
    return { title: line.grok || line.bonga || '…', sub: null };
  }

  function showToast(title, sub, type = 'info') {
    let el = document.getElementById('flavor-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'flavor-toast';
      el.className = 'flavor-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.className = `flavor-toast flavor-toast-${type} show`;
    el.innerHTML = sub
      ? `<p class="flavor-toast-title">${title}</p><p class="flavor-toast-sub">${sub}</p>`
      : `<p class="flavor-toast-title">${title}</p>`;
    clearTimeout(el._hide);
    el._hide = setTimeout(() => el.classList.remove('show'), sub ? 3200 : 2600);
  }

  function mountTipPanel(container) {
    if (!container) return;
    const line = format(pick(TIPS));
    container.innerHTML = `
      <p class="flavor-tip-label">Grok & Bonga say</p>
      <p class="flavor-tip-text">${line.title}</p>
      ${line.sub ? `<p class="flavor-tip-sub">${line.sub}</p>` : ''}
    `;
    if (tipTimer) clearInterval(tipTimer);
    tipTimer = setInterval(() => {
      const next = format(pick(TIPS));
      container.innerHTML = `
        <p class="flavor-tip-label">Grok & Bonga say</p>
        <p class="flavor-tip-text">${next.title}</p>
        ${next.sub ? `<p class="flavor-tip-sub">${next.sub}</p>` : ''}
      `;
    }, 7000);
  }

  function onStart(level) {
    mismatchCount = 0;
    const line = format(pick(START));
    const label = level ? `${level.label} · ${level.pairsLabel || level.pairs + ' pairs'}` : 'Farmyard';
    showToast(label, line.sub ? `${line.title} — ${line.sub}` : line.title, 'success');
  }

  function onWin(gamiResult, moves) {
    const line = format(pick(WIN));
    let sub = line.sub || '';
    if (gamiResult && !gamiResult.rateLimited) {
      sub += (sub ? ' ' : '') + `+${gamiResult.bongaGained} $BONGA · +${gamiResult.xpGained} XP · ${moves} moves`;
      if (gamiResult.perfect) sub += ' · PERFECT';
    }
    return { title: line.title, sub: sub || line.title };
  }

  function onMismatch() {
    mismatchCount += 1;
    if (mismatchCount % 3 !== 0) return;
    const line = format(pick(MISMATCH));
    showToast(line.title, line.sub, 'info');
  }

  function gridUnlockLore(gridId, level) {
    const lore = GRID_UNLOCK[gridId];
    if (!lore) return { title: `🔓 ${level.label} unlocked!`, sub: `${level.pairsLabel || ''} — go deeper.` };
    const line = format(lore);
    return {
      title: `🔓 ${level.label} unlocked!`,
      sub: line.sub ? `${line.title} — ${line.sub}` : line.title,
    };
  }

  function resetMismatch() {
    mismatchCount = 0;
  }

  return {
    mountTipPanel,
    onStart,
    onWin,
    onMismatch,
    gridUnlockLore,
    resetMismatch,
    showToast,
  };
})();