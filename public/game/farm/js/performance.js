/**
 * GrokSight Memory — Device performance tiering
 */

const Performance = (() => {
  let tier = 'high';

  function detect() {
    const mobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry/i.test(navigator.userAgent);
    const lowMemory = navigator.deviceMemory && navigator.deviceMemory <= 4;
    const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smallScreen = window.innerWidth < 400;

    if (reducedMotion) {
      tier = 'low';
    } else if (mobile && (lowMemory || lowCores || smallScreen)) {
      tier = 'low';
    } else if (mobile) {
      tier = 'medium';
    } else {
      tier = 'high';
    }

    document.documentElement.dataset.perf = tier;
    return tier;
  }

  function getTier() {
    return tier;
  }

  function isLowEnd() {
    return tier === 'low';
  }

  function getParticleScale() {
    if (tier === 'low') return 0.35;
    if (tier === 'medium') return 0.65;
    return 1;
  }

  function getParallaxLayers() {
    if (tier === 'low') {
      return [
        { count: 30, speed: 0.01, size: [0.5, 1], opacity: [0.15, 0.35] },
        { count: 15, speed: 0.02, size: [0.8, 1.4], opacity: [0.25, 0.5] },
      ];
    }
    if (tier === 'medium') {
      return [
        { count: 50, speed: 0.012, size: [0.5, 1.1], opacity: [0.2, 0.45] },
        { count: 30, speed: 0.025, size: [0.7, 1.6], opacity: [0.3, 0.6] },
        { count: 12, speed: 0.05, size: [1, 2], opacity: [0.4, 0.8] },
      ];
    }
    return [
      { count: 80, speed: 0.015, size: [0.5, 1.2], opacity: [0.2, 0.5] },
      { count: 50, speed: 0.03, size: [0.8, 1.8], opacity: [0.35, 0.7] },
      { count: 25, speed: 0.06, size: [1.2, 2.5], opacity: [0.5, 1] },
    ];
  }

  function getConfettiCount() {
    if (tier === 'low') return 50;
    if (tier === 'medium') return 100;
    return 180;
  }

  function shouldAnimateParallax() {
    return tier !== 'low';
  }

  function init() {
    detect();
    window.addEventListener('resize', () => {
      if (window.innerWidth < 360 && tier === 'medium') {
        tier = 'low';
        document.documentElement.dataset.perf = tier;
      }
    });
  }

  return {
    init,
    getTier,
    isLowEnd,
    getParticleScale,
    getParallaxLayers,
    getConfettiCount,
    shouldAnimateParallax,
  };
})();