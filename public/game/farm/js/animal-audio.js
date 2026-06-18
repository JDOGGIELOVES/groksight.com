/**
 * GrokSight Animal Match — Farm radio + animal sounds
 */

const AnimalAudio = (() => {
  let ctx = null;
  let masterGain = null;
  let musicBus = null;
  let sfxBus = null;
  let enabled = true;
  let unlocked = false;
  let volume = 0.4;
  let radio = null;
  let radioTimer = null;

  function applyVolume() {
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(enabled ? volume : 0, ctx.currentTime);
    }
  }

  function setEnabled(v) {
    enabled = v;
    if (!enabled) stopRadio();
    else if (unlocked) startRadio();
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
      musicBus.gain.value = 0.75;
      sfxBus.gain.value = 1;
      musicBus.connect(masterGain);
      sfxBus.connect(masterGain);
      masterGain.connect(ctx.destination);
      applyVolume();
    }
    return ctx;
  }

  async function unlock() {
    ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();
    unlocked = true;
    applyVolume();
    if (enabled) startRadio();
    return true;
  }

  function init() { return unlock(); }

  /* ── Farm House Radio (chill house beat loop) ── */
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
    radio = { nodes, bass, stop: stopRadio };
  }

  function stopRadio() {
    if (radioTimer) { clearTimeout(radioTimer); radioTimer = null; }
    if (!radio) return;
    radio.nodes.forEach((n) => { try { n.stop(); } catch (_) {} });
    radio = null;
  }

  /* ── Procedural animal sounds ── */
  const soundBuilders = {
    cow(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(80, t);
      o.frequency.linearRampToValueAtTime(65, t + 0.5);
      o.frequency.linearRampToValueAtTime(70, t + 0.9);
      g.gain.setValueAtTime(vol * 0.4, t);
      g.gain.linearRampToValueAtTime(vol * 0.35, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 300;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 1);
    },
    dog(t, bus, vol) {
      [0, 0.12, 0.28].forEach((d) => {
        const n = ctx.createBufferSource();
        const lb = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
        const nd = lb.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        n.buffer = lb;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol * 0.5, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.08);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 600;
        n.connect(f);
        f.connect(g);
        g.connect(bus);
        n.start(t + d);
      });
    },
    cat(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(500, t);
      o.frequency.linearRampToValueAtTime(700, t + 0.15);
      o.frequency.linearRampToValueAtTime(400, t + 0.5);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * 0.35, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.55);
    },
    frog(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(300, t);
      o.frequency.exponentialRampToValueAtTime(120, t + 0.15);
      g.gain.setValueAtTime(vol * 0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.2);
    },
    pig(t, bus, vol) {
      [0, 0.1].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 200 + Math.random() * 50;
        g.gain.setValueAtTime(vol * 0.3, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.12);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.12);
      });
    },
    chicken(t, bus, vol) {
      [0, 0.08, 0.16].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 800 + Math.random() * 200;
        g.gain.setValueAtTime(vol * 0.15, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.06);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.06);
      });
    },
    sheep(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 350;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 25;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 80;
      lfo.connect(lfoG);
      lfoG.connect(o.frequency);
      g.gain.setValueAtTime(vol * 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      lfo.start(t);
      o.stop(t + 0.6);
      lfo.stop(t + 0.6);
    },
    horse(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(200, t);
      o.frequency.linearRampToValueAtTime(600, t + 0.4);
      o.frequency.linearRampToValueAtTime(400, t + 0.8);
      g.gain.setValueAtTime(vol * 0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 500;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.85);
    },
    duck(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(180, t);
      o.frequency.setValueAtTime(120, t + 0.08);
      g.gain.setValueAtTime(vol * 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.2);
    },
    goat(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(400, t);
      o.frequency.linearRampToValueAtTime(600, t + 0.2);
      g.gain.setValueAtTime(vol * 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.35);
    },
    turkey(t, bus, vol) {
      for (let i = 0; i < 6; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 150 + Math.random() * 100;
        const d = i * 0.07;
        g.gain.setValueAtTime(vol * 0.12, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.06);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.06);
      }
    },
    rabbit(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(900, t);
      o.frequency.exponentialRampToValueAtTime(1200, t + 0.08);
      g.gain.setValueAtTime(vol * 0.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.15);
    },
    rooster(t, bus, vol) { chicken(t, bus, vol * 1.2); },
    donkey(t, bus, vol) { horse(t, bus, vol * 0.8); },
    mouse(t, bus, vol) { rabbit(t, bus, vol * 0.7); },
    owl(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(300, t);
      o.frequency.linearRampToValueAtTime(250, t + 0.4);
      g.gain.setValueAtTime(vol * 0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.5);
    },
    bee(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 220;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 8;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 0.15;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);
      g.gain.value = vol * 0.15;
      o.connect(g);
      g.connect(bus);
      o.start(t);
      lfo.start(t);
      o.stop(t + 0.3);
      lfo.stop(t + 0.3);
    },
    llama(t, bus, vol) { sheep(t, bus, vol * 0.9); },
  };

  function playAnimal(id, opts = {}) {
    if (!enabled || !unlocked) return;
    ensureContext();
    const { volume: vol = 1, delay = 0, detune = 0 } = opts;
    const t = ctx.currentTime + delay;
    const builder = soundBuilders[id];
    if (!builder) return;
    builder(t, sfxBus, vol);
    if (detune) { /* detune applied via builder variation */ }
  }

  function playFlipRustle() {
    if (!enabled || !unlocked) return;
    ensureContext();
    const t = ctx.currentTime;
    const n = ctx.createBufferSource();
    const lb = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate);
    const nd = lb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    n.buffer = lb;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 2000;
    n.connect(f);
    f.connect(g);
    g.connect(sfxBus);
    n.start(t);
  }

  function playPair(id1, id2, isMatch) {
    if (!enabled || !unlocked) return;
    if (isMatch) {
      playAnimal(id1, { volume: 0.75, delay: 0 });
      playAnimal(id2, { volume: 0.75, delay: 0.06 });
    } else {
      playAnimal(id1, { volume: 1, delay: 0 });
      playAnimal(id2, { volume: 1, delay: 0.02 });
    }
  }

  function playMatchChime() {
    if (!enabled || !unlocked) return;
    ensureContext();
    [523, 659, 784].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      const t = ctx.currentTime + i * 0.07;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g);
      g.connect(sfxBus);
      o.start(t);
      o.stop(t + 0.35);
    });
  }

  return {
    init, unlock, setEnabled, isEnabled, isPlaying,
    setVolume, getVolume,
    playAnimal, playPair, playFlipRustle, playMatchChime,
    startRadio, stopRadio,
  };
})();