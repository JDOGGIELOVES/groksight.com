/**
 * GrokSight Animal Match — Farm radio + loud looping animal sounds
 * Flip: animal loops loudly. Mismatch: both loop. Match: loud harmony burst.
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
  let animalLoopTimer = null;

  const MUSIC_MIX = 0.2;
  const SFX_MIX = 2.8;

  const SOUND_DURATION = {
    cow: 950, dog: 580, cat: 620, frog: 400, pig: 500, chicken: 450,
    sheep: 880, horse: 820, duck: 380, goat: 500, turkey: 620, rabbit: 360,
    rooster: 560, donkey: 820, mouse: 320, owl: 580, bee: 360, llama: 820,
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
      sfxComp.threshold.value = -10;
      sfxComp.knee.value = 8;
      sfxComp.ratio.value = 3;
      sfxComp.attack.value = 0.003;
      sfxComp.release.value = 0.12;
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

  function loopInterval(id) {
    return Math.max(280, soundDuration(id) * 0.72);
  }

  function duckRadio() {
    if (!musicBus || !ctx) return;
    musicBus.gain.setTargetAtTime(MUSIC_MIX * 0.12, ctx.currentTime, 0.04);
  }

  function unduckRadio() {
    if (!musicBus || !ctx) return;
    musicBus.gain.setTargetAtTime(MUSIC_MIX, ctx.currentTime, 0.2);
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

  /* ── Loud cartoon animal sounds ── */
  const soundBuilders = {
    cow(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(115, t);
      o.frequency.linearRampToValueAtTime(58, t + 0.7);
      o.frequency.linearRampToValueAtTime(72, t + 0.95);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * 1.35, t + 0.05);
      g.gain.setValueAtTime(vol * 1.2, t + 0.65);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 420;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.95);
    },
    dog(t, bus, vol) {
      [0, 0.17, 0.36].forEach((d) => {
        const n = ctx.createBufferSource();
        const len = Math.floor(ctx.sampleRate * 0.16);
        const lb = ctx.createBuffer(1, len, ctx.sampleRate);
        const nd = lb.getChannelData(0);
        for (let i = 0; i < len; i++) nd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.12));
        n.buffer = lb;
        const o = ctx.createOscillator();
        o.type = 'square';
        o.frequency.value = 195;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol * 1.5, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.16);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 720;
        f.Q.value = 1;
        n.connect(f);
        o.connect(f);
        f.connect(g);
        g.connect(bus);
        n.start(t + d);
        o.start(t + d);
        o.stop(t + d + 0.16);
      });
    },
    cat(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(380, t);
      o.frequency.linearRampToValueAtTime(920, t + 0.18);
      o.frequency.linearRampToValueAtTime(480, t + 0.62);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * 1.4, t + 0.04);
      g.gain.setValueAtTime(vol * 1.1, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.62);
    },
    frog(t, bus, vol) {
      [0, 0.2].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(340, t + d);
        o.frequency.exponentialRampToValueAtTime(95, t + d + 0.16);
        g.gain.setValueAtTime(vol * 1.2, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.2);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.2);
      });
    },
    pig(t, bus, vol) {
      [0, 0.1, 0.21, 0.33].forEach((d, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(240 - i * 18, t + d);
        o.frequency.exponentialRampToValueAtTime(85, t + d + 0.1);
        g.gain.setValueAtTime(vol * 1.45, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.13);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 300;
        f.Q.value = 2.2;
        o.connect(f);
        f.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.13);
      });
    },
    chicken(t, bus, vol) {
      [0, 0.08, 0.16, 0.24, 0.32].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 950 + Math.random() * 350;
        g.gain.setValueAtTime(vol * 0.95, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.08);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.08);
      });
    },
    sheep(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 340;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 26;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 130;
      lfo.connect(lfoG);
      lfoG.connect(o.frequency);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * 1.4, t + 0.06);
      g.gain.setValueAtTime(vol * 1.25, t + 0.6);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.88);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 950;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      lfo.start(t);
      o.stop(t + 0.88);
      lfo.stop(t + 0.88);
    },
    horse(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(200, t);
      o.frequency.linearRampToValueAtTime(780, t + 0.35);
      o.frequency.linearRampToValueAtTime(420, t + 0.82);
      g.gain.setValueAtTime(vol * 1.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.82);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 520;
      o.connect(f);
      f.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.82);
    },
    duck(t, bus, vol) {
      [0, 0.12].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(240, t + d);
        o.frequency.exponentialRampToValueAtTime(120, t + d + 0.1);
        g.gain.setValueAtTime(vol * 1.25, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.2);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.2);
      });
    },
    goat(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(420, t);
      o.frequency.linearRampToValueAtTime(720, t + 0.18);
      o.frequency.linearRampToValueAtTime(500, t + 0.5);
      g.gain.setValueAtTime(vol * 1.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + 0.5);
    },
    turkey(t, bus, vol) {
      for (let i = 0; i < 10; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 130 + Math.random() * 140;
        const d = i * 0.055;
        g.gain.setValueAtTime(vol * 0.55, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.05);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.05);
      }
    },
    rabbit(t, bus, vol) {
      [0, 0.11].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(920, t + d);
        o.frequency.exponentialRampToValueAtTime(1280, t + d + 0.08);
        g.gain.setValueAtTime(vol * 1.1, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.16);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.16);
      });
    },
    rooster(t, bus, vol) {
      [0, 0.12, 0.28].forEach((d, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 620 + i * 180 + Math.random() * 120;
        g.gain.setValueAtTime(vol * 1.1, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.14);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.14);
      });
    },
    donkey(t, bus, vol) {
      [0, 0.42].forEach((d, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(i ? 480 : 240, t + d);
        o.frequency.linearRampToValueAtTime(i ? 320 : 520, t + d + 0.28);
        g.gain.setValueAtTime(vol * 1.25, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.32);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 560;
        o.connect(f);
        f.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.32);
      });
    },
    mouse(t, bus, vol) {
      [0, 0.09, 0.18].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 1100 + Math.random() * 250;
        g.gain.setValueAtTime(vol * 1.0, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.07);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.07);
      });
    },
    owl(t, bus, vol) {
      [0, 0.38].forEach((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(360, t + d);
        o.frequency.linearRampToValueAtTime(260, t + d + 0.32);
        g.gain.setValueAtTime(vol * 1.3, t + d);
        g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.35);
        o.connect(g);
        g.connect(bus);
        o.start(t + d);
        o.stop(t + d + 0.35);
      });
    },
    bee(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 260;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 14;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 0.35;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);
      g.gain.value = vol * 0.85;
      o.connect(g);
      g.connect(bus);
      o.start(t);
      lfo.start(t);
      o.stop(t + 0.36);
      lfo.stop(t + 0.36);
    },
    llama(t, bus, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 280;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 18;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 95;
      lfo.connect(lfoG);
      lfoG.connect(o.frequency);
      g.gain.setValueAtTime(vol * 1.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.82);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      lfo.start(t);
      o.stop(t + 0.82);
      lfo.stop(t + 0.82);
    },
  };

  function playAnimalSound(id, vol = 1.4, delay = 0) {
    if (!enabled) return false;
    ensureContext();
    if (!unlocked) {
      resumeContext().then(() => playAnimalSound(id, vol, delay));
      return false;
    }
    const builder = soundBuilders[id];
    if (!builder) return false;
    duckRadio();
    const t = ctx.currentTime + delay;
    builder(t, sfxBus, vol);
    return true;
  }

  function playFlipRustle() {
    /* card flip uses animal voice instead */
  }

  function stopAllAnimalLoops() {
    if (animalLoopTimer) {
      clearInterval(animalLoopTimer);
      animalLoopTimer = null;
    }
    unduckRadio();
  }

  function stopMismatchLoop() {
    stopAllAnimalLoops();
  }

  function startLoopBurst(ids, vol = 1.5) {
    stopAllAnimalLoops();
    if (!enabled) return;

    const burst = () => {
      duckRadio();
      ids.forEach((id, i) => playAnimalSound(id, vol, i * 0.06));
    };

    burst();
    const intervalMs = ids.length > 1
      ? Math.min(loopInterval(ids[0]), loopInterval(ids[1]))
      : loopInterval(ids[0]);
    animalLoopTimer = setInterval(burst, intervalMs);
  }

  /** First card flipped — loop that animal loudly */
  function startAnimalLoop(id) {
    if (!enabled) return;
    resumeContext().then(() => startLoopBurst([id], 1.55));
  }

  /** Match: loud harmony repeats */
  function playMatchPair(id1, id2) {
    stopAllAnimalLoops();
    if (!enabled) return;
    resumeContext().then(() => {
      [0, 0.22, 0.44].forEach((d) => {
        playAnimalSound(id1, 1.5, d);
        playAnimalSound(id2, 1.5, d + 0.07);
      });
      setTimeout(unduckRadio, 900);
    });
  }

  /** Mismatch: both animals loop loudly until stopped */
  function startMismatchLoop(id1, id2) {
    if (!enabled) return;
    resumeContext().then(() => startLoopBurst([id1, id2], 1.6));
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