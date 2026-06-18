/**
 * GrokSight Memory — Starship Rocket Launch Animation
 * Canvas particles + DOM rocket for big wins.
 */

const RocketLaunch = (() => {
  let canvas = null;
  let ctx = null;
  let animFrame = null;
  let particles = [];
  let fireworks = [];
  let phase = 'idle';
  let startTime = 0;
  let onComplete = null;

  const PHASES = {
    idle: 0,
    ignite: 1,
    launch: 2,
    fireworks: 3,
    done: 4,
  };

  function init() {
    canvas = document.getElementById('rocket-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnFlameParticle(x, y) {
    const angle = Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    const speed = 2 + Math.random() * 4;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed * 0.3,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.02 + Math.random() * 0.03,
      size: 4 + Math.random() * 8,
      hue: 20 + Math.random() * 30,
      type: 'flame',
    });
  }

  function spawnExhaustSmoke(x, y) {
    particles.push({
      x: x + (Math.random() - 0.5) * 20,
      y,
      vx: (Math.random() - 0.5) * 1.5,
      vy: 1 + Math.random() * 2,
      life: 1,
      decay: 0.008 + Math.random() * 0.01,
      size: 6 + Math.random() * 12,
      hue: 0,
      type: 'smoke',
    });
  }

  function spawnFirework(cx, cy) {
    const hue = Math.random() * 60 + 10;
    const count = 30 + Math.floor(Math.random() * 20);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const speed = 2 + Math.random() * 4;
      fireworks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        size: 2 + Math.random() * 3,
        hue,
        trail: [],
      });
    }
  }

  function updateParticles() {
    particles = particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.type === 'flame') p.vy += 0.15;
      if (p.type === 'smoke') {
        p.vy -= 0.05;
        p.size += 0.2;
      }
      return p.life > 0;
    });

    fireworks = fireworks.filter((f) => {
      f.trail.push({ x: f.x, y: f.y });
      if (f.trail.length > 6) f.trail.shift();
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.04;
      f.life -= f.decay;
      return f.life > 0;
    });
  }

  function drawParticles() {
    particles.forEach((p) => {
      const alpha = p.life;
      if (p.type === 'smoke') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(120, 120, 140, ${alpha * 0.3})`;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 55%, ${alpha})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(50, 100%, 80%, ${alpha * 0.8})`;
        ctx.fill();
      }
    });

    fireworks.forEach((f) => {
      f.trail.forEach((t, i) => {
        const a = (i / f.trail.length) * f.life;
        ctx.beginPath();
        ctx.arc(t.x, t.y, f.size * a, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${f.hue}, 100%, 60%, ${a * 0.6})`;
        ctx.fill();
      });
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${f.hue}, 100%, 70%, ${f.life})`;
      ctx.fill();
    });
  }

  function draw() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const elapsed = Date.now() - startTime;
    const cx = canvas.width / 2;
    const groundY = canvas.height * 0.85;
    const rocket = document.getElementById('starship');

    if (phase === 'ignite' || phase === 'launch') {
      const launchElapsed = Math.max(0, elapsed - 1000);
      const rocketY = phase === 'launch'
        ? launchElapsed * launchElapsed * 0.00012
        : 0;
      const baseY = groundY - rocketY;
      const flameIntensity = phase === 'ignite' ? Math.min(elapsed / 800, 1) : 1;
      const perfScale = typeof Performance !== 'undefined' && Performance.isLowEnd() ? 0.35 : 1;
      const flameCount = Math.floor(8 * flameIntensity * perfScale);

      for (let i = 0; i < flameCount; i++) {
        spawnFlameParticle(cx + (Math.random() - 0.5) * 16, baseY + 60);
        if (Math.random() < 0.4 * perfScale) spawnExhaustSmoke(cx, baseY + 70);
      }

      if (phase === 'launch' && rocket) {
        rocket.style.transform = `translateX(-50%) translateY(${-rocketY}px)`;
      }

      if (phase === 'launch' && rocketY > canvas.height * 0.65) {
        phase = 'fireworks';
        if (rocket) rocket.classList.add('gone');
        const fireworkBursts = Performance?.isLowEnd() ? 3 : 5;
        for (let i = 0; i < fireworkBursts; i++) {
          setTimeout(() => {
            spawnFirework(
              cx + (Math.random() - 0.5) * 200,
              canvas.height * 0.15 + Math.random() * 100
            );
          }, i * 300);
        }
      }

      if (phase === 'ignite' && elapsed > 1200) {
        phase = 'launch';
      }
    }

    if (phase === 'fireworks') {
      const fireworkRate = Performance?.isLowEnd() ? 0.015 : 0.03;
      if (Math.random() < fireworkRate) {
        spawnFirework(
          Math.random() * canvas.width,
          canvas.height * 0.1 + Math.random() * canvas.height * 0.3
        );
      }
      if (elapsed > 6000) {
        phase = 'done';
        finish();
        return;
      }
    }

    updateParticles();
    drawParticles();
    animFrame = requestAnimationFrame(draw);
  }

  function finish() {
    cancelAnimationFrame(animFrame);
    animFrame = null;
    particles = [];
    fireworks = [];
    phase = 'idle';

    const scene = document.getElementById('rocket-scene');
    const rocket = document.getElementById('starship');
    if (scene) scene.classList.add('hidden');
    if (rocket) {
      rocket.classList.remove('gone', 'launching');
      rocket.style.transform = 'translateX(-50%) translateY(0)';
    }
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);

    onComplete?.();
    onComplete = null;
  }

  function launch(callback) {
    if (phase !== 'idle') return;
    init();
    onComplete = callback;

    const scene = document.getElementById('rocket-scene');
    const rocket = document.getElementById('starship');
    if (scene) scene.classList.remove('hidden');
    if (rocket) rocket.classList.add('launching');

    phase = 'ignite';
    startTime = Date.now();
    particles = [];
    fireworks = [];

    cancelAnimationFrame(animFrame);
    animFrame = requestAnimationFrame(draw);
  }

  function isActive() {
    return phase !== 'idle';
  }

  return { init, launch, isActive };
})();