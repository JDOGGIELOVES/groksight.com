/**
 * GrokSight Animal Match — Your Trance Radio stream + quiet card flip
 */

const AnimalAudio = (() => {
  const STREAM_URL = 'https://stream.laut.fm/yourtranceradio';
  const RECONNECT_DELAY_MS = 2500;
  const MAX_RECONNECT_ATTEMPTS = 12;

  let radio = null;
  let flipCtx = null;
  let enabled = true;
  let volume = 0.75;
  let unlocked = false;
  let reconnectTimer = null;
  let reconnectAttempts = 0;
  let starting = false;

  function streamSrc() {
    return STREAM_URL + '?_=' + Date.now();
  }

  function clearReconnectTimer() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }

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

  function scheduleReconnect() {
    if (!enabled || !unlocked) return;
    clearReconnectTimer();
    reconnectAttempts += 1;
    if (reconnectAttempts > MAX_RECONNECT_ATTEMPTS) return;

    reconnectTimer = setTimeout(() => {
      if (!enabled || !unlocked) return;
      if (radio) {
        radio.pause();
        radio.removeAttribute('src');
        radio.load();
        radio = null;
      }
      startRadio(true);
    }, RECONNECT_DELAY_MS);
  }

  function bindRadioEvents(audio) {
    audio.addEventListener('playing', () => {
      reconnectAttempts = 0;
    });
    audio.addEventListener('error', () => scheduleReconnect());
    audio.addEventListener('stalled', () => {
      if (enabled && !audio.paused) scheduleReconnect();
    });
    audio.addEventListener('ended', () => scheduleReconnect());
  }

  function startRadio(isReconnect) {
    if (!enabled || !unlocked || starting) return;
    if (radio && !isReconnect) return;

    starting = true;
    clearReconnectTimer();

    if (radio) {
      radio.pause();
      radio.removeAttribute('src');
      radio.load();
      radio = null;
    }

    radio = new Audio(streamSrc());
    radio.preload = 'none';
    radio.volume = volume;
    bindRadioEvents(radio);

    radio.play()
      .then(() => {
        reconnectAttempts = 0;
      })
      .catch(() => {
        if (enabled && unlocked) scheduleReconnect();
      })
      .finally(() => {
        starting = false;
      });
  }

  function stopRadio() {
    clearReconnectTimer();
    reconnectAttempts = 0;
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
    if (enabled && volume > 0) startRadio();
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