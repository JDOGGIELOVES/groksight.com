/**
 * GrokSight Animal Match — First-play tutorial
 */

const Tutorial = (() => {
  const STORAGE_KEY = 'gs-tutorial-done';

  const STEPS = [
    {
      title: 'Welcome to the Farm!',
      body: 'GrokSight Animal Match is a cute memory game on the farmyard. Flip cards to find matching animal pairs!',
      icon: '🌾',
    },
    {
      title: 'Listen to the Animals',
      body: 'Flip two cards to hear the animals! A match plays both sounds once in harmony. A mismatch loops both sounds until the cards flip back.',
      icon: '🔊',
    },
    {
      title: 'Animal Streak',
      body: 'Chain consecutive matches without a miss to build your Animal Streak. Higher streaks mean bigger scores!',
      icon: '🐾',
    },
    {
      title: 'Grow Your Barnyard',
      body: 'Meet every farm animal and fill your barn! Difficulty grows from 4×4 to 6×6 as you become a Farm Master.',
      icon: '🐄',
    },
  ];

  let overlay = null;
  let stepIndex = 0;
  let onComplete = null;

  function isDone() {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  }

  function markDone() {
    localStorage.setItem(STORAGE_KEY, 'true');
  }

  function buildOverlay() {
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'tutorial-overlay';
    overlay.className = 'tutorial-overlay hidden';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Tutorial');
    overlay.innerHTML = `
      <div class="tutorial-card">
        <div id="tutorial-icon" class="tutorial-icon"></div>
        <div class="tutorial-progress" id="tutorial-dots"></div>
        <h3 id="tutorial-title"></h3>
        <p id="tutorial-body"></p>
        <div class="tutorial-actions">
          <button id="tutorial-skip" class="btn-secondary">Skip</button>
          <button id="tutorial-next" class="btn-primary">Next</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#tutorial-skip').addEventListener('click', finish);
    overlay.querySelector('#tutorial-next').addEventListener('click', nextStep);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish();
    });

    const dots = overlay.querySelector('#tutorial-dots');
    dots.innerHTML = STEPS.map((_, i) =>
      `<span class="tutorial-dot" data-step="${i}"></span>`
    ).join('');

    return overlay;
  }

  function renderStep() {
    const step = STEPS[stepIndex];
    const el = buildOverlay();
    el.querySelector('#tutorial-icon').textContent = step.icon;
    el.querySelector('#tutorial-title').textContent = step.title;
    el.querySelector('#tutorial-body').textContent = step.body;

    const nextBtn = el.querySelector('#tutorial-next');
    nextBtn.textContent = stepIndex === STEPS.length - 1 ? 'Start Playing!' : 'Next';

    el.querySelectorAll('.tutorial-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === stepIndex);
      dot.classList.toggle('done', i < stepIndex);
    });
  }

  function nextStep() {
    if (stepIndex < STEPS.length - 1) {
      stepIndex++;
      renderStep();
    } else {
      finish();
    }
  }

  function finish() {
    markDone();
    if (overlay) overlay.classList.add('hidden');
    stepIndex = 0;
    if (onComplete) onComplete();
    onComplete = null;
  }

  function show(callback) {
    onComplete = callback;
    if (isDone()) {
      callback();
      return;
    }
    stepIndex = 0;
    renderStep();
    buildOverlay().classList.remove('hidden');
  }

  return { show, isDone };
})();