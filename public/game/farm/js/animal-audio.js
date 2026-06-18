/**
 * GrokSight Animal Match — Farm radio + real recorded animal sounds (looping)
 */

const AnimalAudio = (() => {
  let ctx = null;
  let masterGain = null;
  let musicBus = null;
  let sfxBus = null;
  let sfxComp = null;
  let enabled = true;
  let unlocked = false;
  let volume = 0.75;
  let radio = null;
  let radioTimer = null;
  let activeSources = [];
  let buffers = {};
  let samplesReady = false;
  let samplesLoading = null;

  const MUSIC_MIX = 0.18;
  const SFX_MIX = 2.6;
  const ANIMAL_VOL = 1.85;

  const SOUND_FILES = {
    cow: 'sounds/cow.mp3',
    dog: 'sounds/dog.mp3',
    cat: 'sounds/cat.mp3',
    frog: 'sounds/frog.mp3',
    pig: 'sounds/pig.mp3',
    chicken: 'sounds/chicken.mp3',
    sheep: 'sounds/sheep.mp3',
    horse: 'sounds/horse.mp3',
    duck: 'sounds/duck.mp3',
    goat: 'sounds/goat.mp3',
    turkey: 'sounds/turkey.mp3',
    rabbit: 'sounds/rabbit.mp3',
    rooster: 'sounds/rooster.mp3',
    donkey: 'sounds/donkey.mp3',
    mouse: 'sounds/mouse.mp3',
    owl: 'sounds/owl.mp3',
    bee: 'sounds/bee.mp3',
    llama: 'sounds/llama.mp3',
  };

  /** Trim loops to the clearest part of each recording */
  const SAMPLE_TRIM = {
    cow: { start: 0, end: 2.2 },
    dog: { start: 0, end: 1.1 },
    cat: { start: 0, end: 1.4 },
    frog: { start: 0, end: 1.6 },
    pig: { start: 0, end: 2.8 },
    chicken: { start: 0, end: 2.4 },
    sheep: { start: 0, end: 2.0 },
    horse: { start: 0, end: 2.5 },
    duck: { start: 0, end: 1.2 },
    goat: { start: 0, end: 1.8 },
    turkey: { start: 0, end: 2.2 },
    rabbit: { start: 0, end: 0.9 },
    rooster: { start: 0, end: 2.5 },
    donkey: { start: 0, end: 3.0 },
    mouse: { start: 0, end: 0.8 },
    owl: { start: 0, end: 1.8 },
    bee: { start: 0, end: 2.0 },
    llama: { start: 0, end: 2.2 },
  };

  function applyVolume() {
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(enabled ? volume : 0, ctx.currentTime);
    }
  }

  function setEnabled(v) {
    enabled = v;
    if (!enabled) {
      stopAllAnimalLoops();
      stopRadio();
    } else if (unlocked) {
      startRadio();
    }
    applyVolume();
  }

  function isEnabled() { return enabled; }
  function isPlaying() { return enabled && unlocked && radio !== null; }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    applyVolume();
  }

  function getVolume() { return volume; }

  function ensureContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      sfxComp = ctx.createDynamicsCompressor();
      sfxComp.threshold.value = -8;
      sfxComp.knee.value = 10;
      sfxComp.ratio.value = 3;
      sfxComp.attack.value = 0.003;
      sfxComp.release.value = 0.1;
      musicBus.gain.value = MUSIC_MIX;
      sfxBus.gain.value = SFX_MIX;
      musicBus.connect(masterGain);
      sfxBus.connect(sfxComp);
      sfxComp.connect(masterGain);
      masterGain.connect(ctx.destination);
      applyVolume();
    }
    return ctx;
  }

  function resumeContext() {
    ensureContext();
    if (ctx.state === 'suspended') {
      return ctx.resume().then(() => {
        unlocked = true;
        return true;
      });
    }
    unlocked = true;
    return Promise.resolve(true);
  }

  function assetBase() {
    const base = document.querySelector('base')?.href;
    return base || `${window.location.origin}/game/farm/`;
  }

  async function loadSamples() {
    if (samplesReady) return true;
    if (samplesLoading) return samplesLoading;

    samplesLoading = (async () => {
      ensureContext();
      const base = assetBase();
      const entries = Object.entries(SOUND_FILES);

      await Promise.all(entries.map(async ([id, path]) => {
        try {
          const url = new URL(path, base).href;
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const ab = await res.arrayBuffer();
          buffers[id] = await ctx.decodeAudioData(ab);
        } catch (err) {
          console.warn(`[AnimalAudio] Failed to load ${id}:`, err);
        }
      }));

      samplesReady = true;
      return true;
    })();

    return samplesLoading;
  }

  async function unlock() {
    await resumeContext();
    await loadSamples();
    applyVolume();
    if (enabled) startRadio();
    return true;
  }

  function init() { return unlock(); }

  function duckRadio() {
    if (!musicBus || !ctx) return;
    musicBus.gain.setTargetAtTime(MUSIC_MIX * 0.08, ctx.currentTime, 0.04);
  }

  function unduckRadio() {
    if (!musicBus || !ctx) return;
    musicBus.gain.setTargetAtTime(MUSIC_MIX, ctx.currentTime, 0.25);
  }

  function stopActiveSources() {
    activeSources.forEach((src) => {
      try { src.stop(); } catch (_) {}
    });
    activeSources = [];
  }

  function playSample(id, { loop = false, vol = ANIMAL_VOL, delay = 0 } = {}) {
    if (!enabled || !buffers[id]) return null;
    ensureContext();
    duckRadio();

    const source = ctx.createBufferSource();
    source.buffer = buffers[id];
    source.loop = loop;

    const trim = SAMPLE_TRIM[id];
    if (trim) {
      const end = Math.min(trim.end, buffers[id].duration);
      source.loopStart = trim.start;
      source.loopEnd = end;
    }

    const gain = ctx.createGain();
    gain.gain.value = vol;

    source.connect(gain);
    gain.connect(sfxBus);
    source.start(ctx.currentTime + delay);

    if (loop) activeSources.push(source);
    else {
      source.onended = () => {
        activeSources = activeSources.filter((s) => s !== source);
        if (activeSources.length === 0) unduckRadio();
      };
      activeSources.push(source);
    }

    return source;
  }

  /* ── Farm House Radio ── */
  function startRadio() {
    if (!enabled || !unlocked || radio) return;
    ensureContext();
    const nodes = [];
    const now = ctx.currentTime;

    const bass = ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.value = 55;
    const bassGain = ctx.createGain();
    bassGain.gain.value = 0.06;
    bass.connect(bassGain);
    bassGain.connect(musicBus);
    bass.start();

    const pad = ctx.createOscillator();
    pad.type = 'triangle';
    pad.frequency.value = 110;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.03;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 400;
    pad.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(musicBus);
    pad.start();

    const noise = ctx.createBufferSource();
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noise.buffer = buf;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 8000;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.008;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(musicBus);
    noise.start();

    nodes.push(bass, pad, noise);

    const bpm = 118;
    const beat = 60 / bpm;
    let step = 0;

    function scheduleBeat() {
      if (!radio) return;
      const t = ctx.currentTime + 0.05;
      const s = step % 16;

      if (s % 4 === 0) playKick(t);
      if (s % 8 === 4) playSnare(t);
      if (s % 2 === 0) playHat(t, 0.04);
      else playHat(t, 0.02);

      if (s % 4 === 0) {
        const notes = [55, 55, 73.42, 65.41];
        bass.frequency.setValueAtTime(notes[Math.floor(s / 4) % 4], t);
      }

      step++;
      radioTimer = setTimeout(scheduleBeat, beat * 1000);
    }

    function playKick(time) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(150, time);
      o.frequency.exponentialRampToValueAtTime(40, time + 0.12);
      g.gain.setValueAtTime(0.35, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
      o.connect(g);
      g.connect(musicBus);
      o.start(time);
      o.stop(time + 0.25);
    }

    function playSnare(time) {
      const n = ctx.createBufferSource();
      const lb = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const nd = lb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      n.buffer = lb;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      n.connect(g);
      g.connect(musicBus);
      n.start(time);
    }

    function playHat(time, vol) {
      const n = ctx.createBufferSource();
      const lb = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
      const nd = lb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      n.buffer = lb;
      const f = ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = 7000;
      const g = ctx.createGain();
      g.gain.value = vol;
      n.connect(f);
      f.connect(g);
      g.connect(musicBus);
      n.start(time);
      n.stop(time + 0.05);
    }

    padGain.gain.setValueAtTime(0, now);
    padGain.gain.linearRampToValueAtTime(0.03, now + 1.5);
    scheduleBeat();
    radio = { nodes, bass };
  }

  function stopRadio() {
    if (radioTimer) { clearTimeout(radioTimer); radioTimer = null; }
    if (!radio) return;
    radio.nodes.forEach((n) => { try { n.stop(); } catch (_) {} });
    radio = null;
  }

  function playFlipRustle() {}

  function stopAllAnimalLoops() {
    stopActiveSources();
    unduckRadio();
  }

  function stopMismatchLoop() {
    stopAllAnimalLoops();
  }

  function startLoopBurst(ids, vol = ANIMAL_VOL) {
    stopAllAnimalLoops();
    if (!enabled) return;

    const ready = ids.filter((id) => buffers[id]);
    if (!ready.length) return;

    ready.forEach((id, i) => playSample(id, { loop: true, vol, delay: i * 0.04 }));
  }

  function startAnimalLoop(id) {
    if (!enabled) return;
    resumeContext()
      .then(() => loadSamples())
      .then(() => startLoopBurst([id]));
  }

  function playMatchPair(id1, id2) {
    stopAllAnimalLoops();
    if (!enabled) return;
    resumeContext()
      .then(() => loadSamples())
      .then(() => {
        [0, 0.35, 0.7].forEach((d) => {
          playSample(id1, { loop: false, vol: ANIMAL_VOL, delay: d });
          playSample(id2, { loop: false, vol: ANIMAL_VOL, delay: d + 0.08 });
        });
        setTimeout(unduckRadio, 1200);
      });
  }

  function startMismatchLoop(id1, id2) {
    if (!enabled) return;
    resumeContext()
      .then(() => loadSamples())
      .then(() => startLoopBurst([id1, id2], ANIMAL_VOL + 0.15));
  }

  function playAnimalSound(id, vol = ANIMAL_VOL, delay = 0) {
    if (!enabled) return false;
    resumeContext()
      .then(() => loadSamples())
      .then(() => playSample(id, { loop: false, vol, delay }));
    return true;
  }

  return {
    init,
    unlock,
    setEnabled,
    isEnabled,
    isPlaying,
    setVolume,
    getVolume,
    playAnimalSound,
    startAnimalLoop,
    playMatchPair,
    startMismatchLoop,
    stopMismatchLoop,
    stopAllAnimalLoops,
    playFlipRustle,
    startRadio,
    stopRadio,
  };
})();