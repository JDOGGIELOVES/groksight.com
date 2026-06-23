/**
 * GrokSight Memory — Confetti celebration (perfect games)
 */

const Confetti = (() => {
  let canvas = null;
  let ctx = null;
  let pieces = [];
  let animFrame = null;
  let running = false;

  const COLORS = ['#ff6b2b', '#ff8c42', '#ffb366', '#ffd700', '#c9b3ff', '#f0f0f5'];

  function init() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'confetti-canvas';
    canvas.className = 'confetti-canvas';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnPiece() {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return {
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * canvas.height * 0.5,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      color,
      vx: (Math.random() - 0.5) * 6,
      vy: 2 + Math.random() * 5,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.2,
      opacity: 1,
    };
  }

  function burst(intensity = 1) {
    init();
    if (!ctx) return;

    const count = Math.floor(Performance.getConfettiCount() * intensity);
    for (let i = 0; i < count; i++) {
      const p = spawnPiece();
      p.x = canvas.width * 0.5 + (Math.random() - 0.5) * canvas.width * 0.6;
      p.y = canvas.height * 0.3 + (Math.random() - 0.5) * 100;
      p.vy = -(4 + Math.random() * 8);
      p.vx = (Math.random() - 0.5) * 12;
      pieces.push(p);
    }

    if (!running) {
      running = true;
      animFrame = requestAnimationFrame(draw);
    }
  }

  function draw() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces = pieces.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.vx *= 0.99;
      p.rotation += p.spin;
      if (p.y > canvas.height + 20) p.opacity -= 0.05;

      if (p.opacity <= 0) return false;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      return true;
    });

    if (pieces.length > 0) {
      animFrame = requestAnimationFrame(draw);
    } else {
      running = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function stop() {
    pieces = [];
    running = false;
    if (animFrame != null) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  return { init, burst, stop };
})();