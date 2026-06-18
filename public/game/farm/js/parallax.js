/**
 * GrokSight Memory — Parallax starfield background
 */

const ParallaxStars = (() => {
  let canvas = null;
  let ctx = null;
  let layers = [];
  let mouseX = 0.5;
  let mouseY = 0.5;
  let animFrame = null;
  let running = false;
  let frameSkip = 0;

  function createLayer(config) {
    const stars = [];
    for (let i = 0; i < config.count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: config.size[0] + Math.random() * (config.size[1] - config.size[0]),
        opacity: config.opacity[0] + Math.random() * (config.opacity[1] - config.opacity[0]),
        twinkle: Math.random() * Math.PI * 2,
      });
    }
    return { stars, speed: config.speed, drift: (Math.random() - 0.5) * 0.0002 };
  }

  function init() {
    canvas = document.getElementById('parallax-canvas');
    if (!canvas) return;

    if (Performance.isLowEnd()) {
      canvas.classList.add('parallax-reduced');
    }

    ctx = canvas.getContext('2d');
    resize();

    layers = Performance.getParallaxLayers().map(createLayer);

    window.addEventListener('resize', resize);
    if (Performance.shouldAnimateParallax()) {
      document.addEventListener('mousemove', onMouse);
      document.addEventListener('touchmove', onTouch, { passive: true });
    }

    if (!running) {
      running = true;
      animFrame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    if (!canvas) return;
    const dpr = Performance.isLowEnd() ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onMouse(e) {
    mouseX = e.clientX / window.innerWidth;
    mouseY = e.clientY / window.innerHeight;
  }

  function onTouch(e) {
    if (!e.touches.length) return;
    mouseX = e.touches[0].clientX / window.innerWidth;
    mouseY = e.touches[0].clientY / window.innerHeight;
  }

  function draw(time) {
    if (!ctx || !canvas) return;

    if (Performance.isLowEnd()) {
      frameSkip++;
      if (frameSkip % 2 !== 0) {
        animFrame = requestAnimationFrame(draw);
        return;
      }
    }

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const t = time * 0.001;
    const useParallax = Performance.shouldAnimateParallax();
    const offsetX = useParallax ? (mouseX - 0.5) * 40 : 0;
    const offsetY = useParallax ? (mouseY - 0.5) * 40 : 0;

    layers.forEach((layer, li) => {
      const parallaxX = offsetX * layer.speed * 80;
      const parallaxY = offsetY * layer.speed * 80;
      const isAccent = li === layers.length - 1 && layers.length > 2;

      layer.stars.forEach((star) => {
        star.y += layer.drift + layer.speed * 0.0008;
        if (star.y > 1) star.y -= 1;

        const x = ((star.x + parallaxX * 0.001 + t * layer.speed * 0.008) % 1) * window.innerWidth;
        const y = star.y * window.innerHeight;
        const twinkle = 0.6 + 0.4 * Math.sin(t * 2 + star.twinkle);
        const alpha = star.opacity * twinkle;

        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        if (isAccent) {
          ctx.fillStyle = `hsla(30, 80%, 70%, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        }
        ctx.fill();
      });
    });

    animFrame = requestAnimationFrame(draw);
  }

  return { init };
})();