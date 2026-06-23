/**
 * GrokSight Animal Match — First-play tutorial with visual demos
 */

const Tutorial = (() => {
  const STORAGE_KEY = 'gs-tutorial-done';

  const STEPS = [
    {
      title: 'Flip cards',
      body: 'Tap any face-down card to reveal the animal. Cards are sized for easy thumbs on mobile.',
      visual: 'flip',
    },
    {
      title: 'Find pairs',
      body: 'Flip two cards per turn. Matching pairs stay face-up. Mismatches flip back — remember where they hid!',
      visual: 'match',
    },
    {
      title: 'Score & streak',
      body: 'Chain matches to build your Animal Streak and score big. Fill your barn as grids grow from 4×4 to 6×6!',
      visual: 'streak',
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

  function visualHtml(type) {
    switch (type) {
      case 'flip':
        return `
          <div class="tutorial-demo tutorial-demo--flip" aria-hidden="true">
            <div class="tutorial-mock-card tutorial-mock-card--back"></div>
            <div class="tutorial-mock-card tutorial-mock-card--front tutorial-mock-card--cow">🐄</div>
            <span class="tutorial-finger">👆</span>
          </div>`;
      case 'match':
        return `
          <div class="tutorial-demo tutorial-demo--row" aria-hidden="true">
            <div class="tutorial-mock-card tutorial-mock-card--mini tutorial-mock-card--matched">🐷</div>
            <div class="tutorial-mock-card tutorial-mock-card--mini tutorial-mock-card--matched">🐷</div>
            <div class="tutorial-mock-card tutorial-mock-card--mini tutorial-mock-card--back"></div>
            <div class="tutorial-mock-card tutorial-mock-card--mini tutorial-mock-card--back"></div>
          </div>`;
      case 'streak':
        return `
          <div class="tutorial-demo tutorial-demo--streak" aria-hidden="true">
            <div class="tutorial-streak-pill">🐾 ×3 STREAK</div>
            <div class="tutorial-score-pop">+120</div>
          </div>`;
      case 'grid':
        return `
          <div class="tutorial-demo tutorial-demo--grid" aria-hidden="true">
            <span class="tutorial-grid-step is-done">4×4</span>
            <span class="tutorial-grid-arrow">→</span>
            <span class="tutorial-grid-step is-next">5×5</span>
            <span class="tutorial-grid-arrow">→</span>
            <span class="tutorial-grid-step">6×6</span>
          </div>`;
      case 'radio':
        return `
          <div class="tutorial-demo tutorial-demo--radio" aria-hidden="true">
            <div class="tutorial-radio-bar">
              <span class="tutorial-radio-icon">📻</span>
              <span class="tutorial-radio-waves"></span>
            </div>
            <div class="tutorial-mock-card tutorial-mock-card--mini tutorial-mock-card--back tutorial-mock-card--tap"></div>
          </div>`;
      default:
        return '';
    }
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
        <div class="tutorial-progress" id="tutorial-dots"></div>
        <div id="tutorial-demo" class="tutorial-demo-wrap"></div>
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
    el.querySelector('#tutorial-demo').innerHTML = visualHtml(step.visual);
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

  function dismiss() {
    if (overlay) overlay.classList.add('hidden');
    stepIndex = 0;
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

  return { show, isDone, dismiss };
})();