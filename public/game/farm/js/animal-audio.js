/**
 * GrokSight Animal Match — House Attack Radio stream + quiet card flip only
 */

const AnimalAudio = (() => {
  const STREAM_URL = '/api/radio/house-attack';

  let radio = null;
  let flipCtx = null;
  let enabled = true;
  let volume = 0.75;
  let unlocked = false;

  function applyVolume() {
    if (radio) {
      radio.volume = enabled ? volume : 0;
    }
  }

  function setEnabled(v) {
    enabled = v;
    if (!enabled) {
      stopRadio();
    } else if (unlocked) {
      startRadio();
    }
    applyVolume();
  }

  function isEnabled() {
    return enabled;
  }

  function isPlaying() {
    return radio !== null && !radio.paused && !radio.ended;
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    applyVolume();
  }

  function getVolume() {
    return volume;
  }

  function ensureFlipCtx() {
    if (!flipCtx) {
      flipCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (flipCtx.state === 'suspended') {
      return flipCtx.resume();
    }
    return Promise.resolve();
  }

  function startRadio() {
    if (!enabled || !unlocked || radio) return;

    radio = new Audio(STREAM_URL);
    radio.volume = volume;
    radio.addEventListener('error', () => {
      stopRadio();
    });

    radio.play().catch(() => {
      stopRadio();
    });
  }

  function stopRadio() {
    if (!radio) return;
    radio.pause();
    radio.removeAttribute('src');
    radio.load();
    radio = null;
  }

  async function unlock() {
    unlocked = true;
    await ensureFlipCtx();
    applyVolume();
    if (enabled) startRadio();
    return true;
  }

  function init() {
    return unlock();
  }

  function playFlipSound() {
    if (!enabled) return;

    ensureFlipCtx().then(() => {
      if (!flipCtx) return;
      const ctx = flipCtx;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);

      filter.type = 'lowpass';
      filter.frequency.value = 2400;

      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    });
  }

  return {
    init,
    unlock,
    setEnabled,
    isEnabled,
    isPlaying,
    setVolume,
    getVolume,
    playFlipSound,
    startRadio,
    stopRadio,
  };
})();