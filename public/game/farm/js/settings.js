/**
 * GrokSight Animal Match — Settings & progress reset
 */

const Settings = (() => {
  const VOLUME_KEY = 'gs-volume';
  const DEFAULT_VOLUME = 0.75;
  const MAX_VOLUME = 1.0;

  const PROGRESS_KEYS = [
    'gs-truth-streak',
    'gs-animals-met',
    'gs-constellation',
    'gs-bonga-wallet',
    'gs-leaderboard',
    'gs-tutorial-done',
    'gs-gamification',
    'gs-security-meta',
  ];

  function getVolume() {
    const stored = parseFloat(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(stored) ? stored : DEFAULT_VOLUME;
  }

  function setVolume(value) {
    const clamped = Math.max(0, Math.min(MAX_VOLUME, value));
    localStorage.setItem(VOLUME_KEY, String(clamped));
    AnimalAudio.setVolume(clamped);
    return clamped;
  }

  function volumeToSlider(volume) {
    return Math.round((volume / MAX_VOLUME) * 100);
  }

  function sliderToVolume(slider) {
    return (slider / 100) * MAX_VOLUME;
  }

  function resetProgress() {
    PROGRESS_KEYS.forEach((key) => localStorage.removeItem(key));
    if (typeof Security !== 'undefined') Security.clearMeta();
    return true;
  }

  function applySaved() {
    AnimalAudio.setVolume(getVolume());
  }

  return {
    getVolume,
    setVolume,
    volumeToSlider,
    sliderToVolume,
    resetProgress,
    applySaved,
    DEFAULT_VOLUME,
    MAX_VOLUME,
  };
})();