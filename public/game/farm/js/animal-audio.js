/**
 * GrokSight Animal Match — Farm radio + animal sounds
 * Match: both sounds once in harmony. Mismatch: loop until stopMismatchLoop().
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
  let mismatchTimer = null;

  const MUSIC_MIX = 0.38;
  const SFX_MIX = 1.15;

  const SOUND_DURATION = {
    cow: 1100, dog: 700, cat: 650, frog: 450, pig: 550, chicken: 500,
    sheep: 750, horse: 900, duck: 400, goat: 500, turkey: 650, rabbit: 350,
    rooster: 600, donkey: 850, mouse: 300, owl: 600, bee: 400, llama: 700,
  };

  function applyVolume() {
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(enabled ? volume : 0, ctx.currentTime);
    }
  }

  function setEnabled(v) {
    enabled = v;
    if (!enabled) {
      stopMismatchLoop();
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
      musicBus.gain.value = MUSIC_MIX;
      sfxBus.gain.value = SFX_MIX;
      musicBus.connect(masterGain);
      sfxBus.connect(masterGain);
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

  async function unlock() {
    await resumeContext();
    applyVolume();
    if (enabled) startRadio();
    return true;
  }

  function init() { return unlock(); }

  function soundDuration(id) {
    return SOUND_DURATION[id] || 700;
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

  /* ── Animal sound builders (one-shot) ── */
  const soundBuilders = {
    cow(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(95, t);
      o.frequency.linearRampToValueAtTime(62, t + 0.55);
      o.frequency.linearRampToValueAtTime(68, t + 0.95);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * 0.55, t + 0.04);
      g.gain.setValueAtTime(vol * 0.5, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.05);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 350;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 1.05);
    },
    dog(t, bus, vol) {
      [0, 0.14, 0.32].forEach((d) => {
        const n = ctx.createBufferSource();
        const lb = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
        const nd = lb.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        n.buffer = lb;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol * 0.65, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.1);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 520;
        f.Q.value = 1.2;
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
      o.frequency.setValueAtTime(420, t);
      o.frequency.linearRampToValueAtTime(780, t + 0.12);
      o.frequency.linearRampToValueAtTime(520, t + 0.55);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * 0.45, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.6);
    },
    frog(t, bus, vol) {
      [0, 0.18].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(280, t + d);
        o.frequency.exponentialRampToValueAtTime(110, t + d + 0.14);
        g.gain.setValueAtTime(vol * 0.35, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.18);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.18);
      });
    },
    pig(t, bus, vol) {
      [0, 0.12, 0.24].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 180 + Math.random() * 60;
        g.gain.setValueAtTime(vol * 0.4, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.14);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.14);
      });
    },
    chicken(t, bus, vol) {
      [0, 0.07, 0.14, 0.21].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 900 + Math.random() * 250;
        g.gain.setValueAtTime(vol * 0.22, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.07);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.07);
      });
    },
    sheep(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 380;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 22;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 90;
      lfo.connect(lfoG);
      lfoG.connect(o.frequency);
      g.gain.setValueAtTime(vol * 0.42, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      lfo.start(t);
      o.stop(t + 0.7);
      lfo.stop(t + 0.7);
    },
    horse(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(180, t);
      o.frequency.linearRampToValueAtTime(650, t + 0.45);
      o.frequency.linearRampToValueAtTime(380, t + 0.85);
      g.gain.setValueAtTime(vol * 0.38, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 480;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.9);
    },
    duck(t, bus, vol) {
      [0, 0.1].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(200, t + d);
        o.frequency.setValueAtTime(130, t + d + 0.07);
        g.gain.setValueAtTime(vol * 0.38, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.18);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.18);
      });
    },
    goat(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(380, t);
      o.frequency.linearRampToValueAtTime(620, t + 0.22);
      o.frequency.linearRampToValueAtTime(450, t + 0.45);
      g.gain.setValueAtTime(vol * 0.4, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.48);
    },
    turkey(t, bus, vol) {
      for (let i = 0; i < 8; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 140 + Math.random() * 120;
        const d = i * 0.065;
        g.gain.setValueAtTime(vol * 0.16, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.055);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.055);
      }
    },
    rabbit(t, bus, vol) {
      [0, 0.1].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(850, t + d);
        o.frequency.exponentialRampToValueAtTime(1150, t + d + 0.07);
        g.gain.setValueAtTime(vol * 0.28, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.14);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.14);
      });
    },
    rooster(t, bus, vol) {
      [0, 0.1, 0.22].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 700 + Math.random() * 300;
        g.gain.setValueAtTime(vol * 0.28, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.12);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.12);
      });
    },
    donkey(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(220, t);
      o.frequency.linearRampToValueAtTime(480, t + 0.5);
      o.frequency.linearRampToValueAtTime(300, t + 0.82);
      g.gain.setValueAtTime(vol * 0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 500;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.85);
    },
    mouse(t, bus, vol) {
      [0, 0.08, 0.16].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 1000 + Math.random() * 200;
        g.gain.setValueAtTime(vol * 0.2, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.06);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.06);
      });
    },
    owl(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(320, t);
      o.frequency.linearRampToValueAtTime(240, t + 0.45);
      g.gain.setValueAtTime(vol * 0.42, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.55);
    },
    bee(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 240;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 10;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 0.2;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);
      g.gain.value = vol * 0.22;
      o.connect(g);
      g.connect(bus);
      o.start(t);
      lfo.start(t);
      o.stop(t + 0.35);
      lfo.stop(t + 0.35);
    },
    llama(t, bus, vol) { soundBuilders.sheep(t, bus, vol * 0.95); },
  };

  function playAnimalSound(id, vol = 1, delay = 0) {
    if (!enabled) return false;
    ensureContext();
    if (!unlocked) {
      resumeContext().then(() => playAnimalSound(id, vol, delay));
      return false;
    }
    const builder = soundBuilders[id];
    if (!builder) return false;
    const t = ctx.currentTime + delay;
    builder(t, sfxBus, vol);
    return true;
  }

  function playFlipRustle() {
    if (!enabled || !unlocked) return;
    ensureContext();
    const t = ctx.currentTime;
    const n = ctx.createBufferSource();
    const lb = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const nd = lb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    n.buffer = lb;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 2000;
    n.connect(f);
    f.connect(g);
    g.connect(sfxBus);
    n.start(t);
  }

  function stopMismatchLoop() {
    if (mismatchTimer) {
      clearInterval(mismatchTimer);
      mismatchTimer = null;
    }
  }

  /** Match: both animals once in harmony, then done */
  function playMatchPair(id1, id2) {
    stopMismatchLoop();
    if (!enabled) return;
    resumeContext().then(() => {
      playAnimalSound(id1, 0.8, 0);
      playAnimalSound(id2, 0.8, 0.08);
    });
  }

  /** Mismatch: loop both sounds until stopMismatchLoop() */
  function startMismatchLoop(id1, id2) {
    stopMismatchLoop();
    if (!enabled) return;

    const runLoop = () => {
      const burst = () => {
        playAnimalSound(id1, 0.92, 0);
        playAnimalSound(id2, 0.92, 0.05);
      };
      burst();
      const intervalMs = Math.max(soundDuration(id1), soundDuration(id2)) + 120;
      mismatchTimer = setInterval(burst, intervalMs);
    };

    resumeContext().then(runLoop);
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
    playMatchPair,
    startMismatchLoop,
    stopMismatchLoop,
    playFlipRustle,
    startRadio,
    stopRadio,
  };
})();