/**
 * Inline music controls for title + game screens (mirrors realm LiveRadioPlayer)
 */

const FarmRadioPlayer = (() => {
  const instances = [];

  function renderInstance(inst) {
    const on = Progress.isSoundEnabled();
    const playing = typeof AnimalAudio !== 'undefined' && AnimalAudio.isPlaying();
    const vol = Settings.getVolume();
    const sliderVal = Settings.volumeToSlider(vol);

    if (inst.volSlider) inst.volSlider.value = sliderVal;
    if (inst.volLabel) inst.volLabel.textContent = `${sliderVal}%`;

    if (inst.toggleBtn) {
      inst.toggleBtn.textContent = on && playing ? '■ Stop Music' : '▶ Play Music';
      inst.toggleBtn.classList.toggle('is-playing', on && playing);
      inst.toggleBtn.setAttribute('aria-pressed', on && playing ? 'true' : 'false');
    }

    if (inst.statusEl) {
      if (on && playing) {
        inst.statusEl.textContent = '● STREAMING LIVE';
        inst.statusEl.className = 'farm-radio-hint farm-radio-hint--live';
      } else if (on) {
        inst.statusEl.textContent = 'Connecting…';
        inst.statusEl.className = 'farm-radio-hint farm-radio-hint--live';
      } else {
        inst.statusEl.textContent = "Music starts off — tap Play when you're ready";
        inst.statusEl.className = 'farm-radio-hint';
      }
    }
  }

  function syncAll() {
    instances.forEach(renderInstance);
  }

  async function handleToggle() {
    const on = Progress.isSoundEnabled();

    if (on) {
      Progress.setSoundEnabled(false);
      if (typeof AnimalAudio !== 'undefined') AnimalAudio.stopRadio();
    } else {
      Progress.setSoundEnabled(true);
      if (typeof AnimalAudio !== 'undefined') {
        await AnimalAudio.unlock();
        AnimalAudio.startRadio();
      }
    }

    syncAll();
    if (typeof updateMusicStatusUI === 'function') updateMusicStatusUI();
  }

  function handleVolumeInput(sliderVal) {
    Settings.setVolume(Settings.sliderToVolume(sliderVal));
    syncAll();
  }

  function mount(root) {
    const inst = {
      root,
      toggleBtn: root.querySelector('[data-radio-toggle]'),
      volSlider: root.querySelector('[data-radio-volume]'),
      volLabel: root.querySelector('[data-radio-vol-label]'),
      statusEl: root.querySelector('[data-radio-status]'),
    };

    inst.toggleBtn?.addEventListener('click', () => void handleToggle());

    inst.volSlider?.addEventListener('input', () => {
      const val = parseInt(inst.volSlider.value, 10);
      handleVolumeInput(val);
      if (inst.volLabel) inst.volLabel.textContent = `${val}%`;
    });

    instances.push(inst);
    renderInstance(inst);
  }

  function init() {
    document.querySelectorAll('.farm-radio-player').forEach(mount);
  }

  return { init, syncAll };
})();