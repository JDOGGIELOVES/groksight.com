/**
 * GrokSight Animal Match — Grok farmer voice lines
 */

const GrokVoice = (() => {
  const VOICE_KEY = 'gs-voice-enabled';
  let enabled = true;
  let lastSpeak = 0;
  const COOLDOWN_MS = 2200;

  const LINES = {
    match_streak: [
      'Animal streak! You are on fire, farmer!',
      'Consecutive matches! Grok approves.',
    ],
    win: [
      'Wonderful work! The farm is proud of you.',
      'All animals accounted for. Excellent farming!',
    ],
    perfect: [
      'A perfect round! Grok nominates you for Farmer of the Year.',
      'Flawless! Even the chickens are clapping.',
    ],
    high_score: [
      'New high score! Grok is telling everyone at the barn.',
      'Record breaker! The donkey is doing a happy dance.',
    ],
    mismatch: [
      'Oops! Those two do not match. Try again!',
      'Ha! That sounded funny. Keep looking, farmer.',
    ],
    welcome: [
      'Welcome to the farm! Match the animals and listen closely.',
      'Hey farmer! Grok here. Flip cards and find the animal pairs.',
    ],
  };

  function isEnabled() {
    return localStorage.getItem(VOICE_KEY) !== 'false';
  }

  function setEnabled(value) {
    enabled = value;
    localStorage.setItem(VOICE_KEY, String(value));
    if (!value) window.speechSynthesis?.cancel();
  }

  function pick(key) {
    const pool = LINES[key] || LINES.win;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function speak(key) {
    if (!enabled || !window.speechSynthesis) return;
    const now = Date.now();
    if (now - lastSpeak < COOLDOWN_MS) return;
    lastSpeak = now;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(pick(key));
    utter.rate = 1.05;
    utter.pitch = 1.1;
    utter.volume = 0.85;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) => v.name.includes('Google US English'))
      || voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utter.voice = preferred;

    window.speechSynthesis.speak(utter);
  }

  function init() {
    enabled = isEnabled();
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
  }

  return { init, speak, setEnabled, isEnabled };
})();