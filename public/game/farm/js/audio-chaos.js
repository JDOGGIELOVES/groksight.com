/**
 * GrokSight Memory — Audio system
 * Cosmic ambient music + layered chaos SFX via Web Audio API.
 */

const AudioChaos = (() => {
  const LAYER_TYPES = ['whoosh', 'hum', 'drone', 'pulse', 'shimmer', 'warp'];
  const MAX_LAYERS = 12;
  const FADE_MS = 600;
  const MUSIC_FADE = 1.5;

  let ctx = null;
  let masterGain = null;
  let musicBus = null;
  let sfxBus = null;
  let layers = [];
  let music = null;
  let enabled = true;
  let unlocked = false;
  let volume = 0.35;

  function applyMasterVolume() {
    if (!masterGain) return;
    masterGain.gain.setValueAtTime(enabled ? volume : 0, ctx?.currentTime || 0);
  }

  function setEnabled(value) {
    enabled = value;
    if (!enabled) {
      stopAmbientMusic();
      clearAll();
      applyMasterVolume();
    } else if (unlocked) {
      applyMasterVolume();
      startAmbientMusic();
    }
  }

  function isEnabled() {
    return enabled;
  }

  function isPlaying() {
    return enabled && unlocked && music !== null;
  }

  function setVolume(value) {
    volume = Math.max(0, Math.min(1, value));
    applyMasterVolume();
  }

  function getVolume() {
    return volume;
  }

  function ensureContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      musicBus.gain.value = 0.85;
      sfxBus.gain.value = 1;
      musicBus.connect(masterGain);
      sfxBus.connect(masterGain);
      masterGain.connect(ctx.destination);
      applyMasterVolume();
    }
    return ctx;
  }

  async function unlock() {
    ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    unlocked = true;
    applyMasterVolume();
    if (enabled) {
      startAmbientMusic();
    }
    return true;
  }

  function createNoiseBuffer(duration = 2) {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function startAmbientMusic() {
    if (!enabled || !unlocked || music) return;
    ensureContext();

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 520;
    padFilter.Q.value = 0.7;

    const padGain = ctx.createGain();
    padGain.gain.value = 0;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 55;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 82.5;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = 110;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.06;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 120;
    lfo.connect(lfoDepth);
    lfoDepth.connect(padFilter.frequency);

    const mix = ctx.createGain();
    osc1.connect(mix);
    osc2.connect(mix);
    osc3.connect(mix);
    mix.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(musicBus);

    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(6);
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 280;
    noiseFilter.Q.value = 0.5;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.018;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(musicBus);

    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = 220;
    const shimmerLfo = ctx.createOscillator();
    shimmerLfo.frequency.value = 0.12;
    const shimmerLfoGain = ctx.createGain();
    shimmerLfoGain.gain.value = 30;
    shimmerLfo.connect(shimmerLfoGain);
    shimmerLfoGain.connect(shimmer.frequency);
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.012;
    shimmer.connect(shimmerGain);
    shimmerGain.connect(musicBus);

    const now = ctx.currentTime;
    padGain.gain.setValueAtTime(0, now);
    padGain.gain.linearRampToValueAtTime(0.09, now + MUSIC_FADE);

    osc1.start();
    osc2.start();
    osc3.start();
    lfo.start();
    noise.start();
    shimmer.start();
    shimmerLfo.start();

    music = {
      nodes: [osc1, osc2, osc3, lfo, noise, shimmer, shimmerLfo],
      padGain,
      noiseGain,
      shimmerGain,
    };
  }

  function stopAmbientMusic() {
    if (!music || !ctx) return;
    const { padGain, noiseGain, shimmerGain, nodes } = music;
    const now = ctx.currentTime;

    padGain.gain.cancelScheduledValues(now);
    padGain.gain.setValueAtTime(padGain.gain.value, now);
    padGain.gain.linearRampToValueAtTime(0, now + MUSIC_FADE);

    noiseGain.gain.linearRampToValueAtTime(0, now + MUSIC_FADE);
    shimmerGain.gain.linearRampToValueAtTime(0, now + MUSIC_FADE);

    const snapshot = music;
    music = null;

    setTimeout(() => {
      snapshot.nodes.forEach((n) => {
        try { n.stop(); } catch (_) { /* already stopped */ }
      });
    }, MUSIC_FADE * 1000 + 100);
  }

  function fadeOut(node, gainParam, onDone) {
    const now = ctx.currentTime;
    gainParam.cancelScheduledValues(now);
    gainParam.setValueAtTime(gainParam.value, now);
    gainParam.linearRampToValueAtTime(0.001, now + FADE_MS / 1000);
    setTimeout(() => {
      try {
        node.stop?.();
        node.disconnect?.();
      } catch (_) { /* already stopped */ }
      onDone?.();
    }, FADE_MS + 50);
  }

  function buildWhoosh() {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(3);
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 200 + Math.random() * 400;
    filter.Q.value = 2;
    const gain = ctx.createGain();
    gain.gain.value = 0.08 + layers.length * 0.015;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.3 + Math.random() * 0.5;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    source.start();
    lfo.start();
    return { nodes: [source, lfo], gain: gain.gain, stop: () => {
      fadeOut(source, gain.gain, () => { lfo.stop(); });
    }};
  }

  function buildHum() {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 55 + Math.random() * 30;
    const gain = ctx.createGain();
    gain.gain.value = 0.06 + layers.length * 0.012;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    osc.start();
    return { nodes: [osc], gain: gain.gain, stop: () => fadeOut(osc, gain.gain) };
  }

  function buildDrone() {
    const freq1 = 80 + Math.random() * 40;
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = freq1;
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq1 * 1.005;
    const gain = ctx.createGain();
    gain.gain.value = 0.05 + layers.length * 0.01;
    const merger = ctx.createGain();
    osc1.connect(merger);
    osc2.connect(merger);
    merger.connect(gain);
    gain.connect(sfxBus);
    osc1.start();
    osc2.start();
    return { nodes: [osc1, osc2], gain: gain.gain, stop: () => {
      fadeOut(osc1, gain.gain, () => osc2.stop());
    }};
  }

  function buildPulse() {
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 120 + Math.random() * 80;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 2 + Math.random() * 3;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.04;
    const gain = ctx.createGain();
    gain.gain.value = 0.04 + layers.length * 0.008;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start();
    lfo.start();
    return { nodes: [osc, lfo], gain: gain.gain, stop: () => {
      fadeOut(osc, gain.gain, () => lfo.stop());
    }};
  }

  function buildShimmer() {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 400 + Math.random() * 600;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5 + Math.random() * 8;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 200;
    const gain = ctx.createGain();
    gain.gain.value = 0.03 + layers.length * 0.007;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start();
    lfo.start();
    return { nodes: [osc, lfo], gain: gain.gain, stop: () => {
      fadeOut(osc, gain.gain, () => lfo.stop());
    }};
  }

  function buildWarp() {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(2);
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 800;
    const gain = ctx.createGain();
    gain.gain.value = 0.04 + layers.length * 0.01;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.15;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 600;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    source.start();
    lfo.start();
    return { nodes: [source, lfo], gain: gain.gain, stop: () => {
      fadeOut(source, gain.gain, () => lfo.stop());
    }};
  }

  const builders = {
    whoosh: buildWhoosh,
    hum: buildHum,
    drone: buildDrone,
    pulse: buildPulse,
    shimmer: buildShimmer,
    warp: buildWarp,
  };

  function playFlipSound() {
    if (!enabled || !unlocked) return;
    ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  function playMatchChime() {
    if (!enabled || !unlocked) return;
    ensureContext();
    const freqs = [523, 659, 784];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.08;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(gain);
      gain.connect(sfxBus);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  function addLayer() {
    if (!enabled || !unlocked) return layers.length;
    if (layers.length >= MAX_LAYERS) return layers.length;
    ensureContext();
    const type = LAYER_TYPES[layers.length % LAYER_TYPES.length];
    const layer = builders[type]();
    layer.type = type;
    layers.push(layer);
    return layers.length;
  }

  function removeLayer() {
    if (layers.length === 0) return 0;
    const layer = layers.pop();
    layer.stop();
    return layers.length;
  }

  function clearAll() {
    while (layers.length > 0) {
      removeLayer();
    }
  }

  function getLayerCount() {
    return layers.length;
  }

  function init() {
    return unlock();
  }

  return {
    init,
    unlock,
    addLayer,
    removeLayer,
    clearAll,
    getLayerCount,
    playFlipSound,
    playMatchChime,
    setEnabled,
    isEnabled,
    isPlaying,
    setVolume,
    getVolume,
  };
})();