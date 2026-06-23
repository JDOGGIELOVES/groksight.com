'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export type MemoryTutorialTheme = 'cosmic' | 'cyberpunk' | 'ocean' | 'dino' | 'safari';

interface MemoryTutorialProps {
  open: boolean;
  theme?: MemoryTutorialTheme;
  onComplete: () => void;
}

const THEME_ACCENT: Record<MemoryTutorialTheme, string> = {
  cosmic: '#ff6b00',
  cyberpunk: '#ff2d95',
  ocean: '#2dd4bf',
  dino: '#84cc16',
  safari: '#22c55e',
};

const STEPS = [
  {
    title: 'Flip cards',
    body: 'Tap any face-down card to reveal it. Cards are sized for easy thumbs on mobile.',
    visual: 'flip' as const,
  },
  {
    title: 'Find pairs',
    body: 'Flip two cards per turn. Matches stay face-up; mismatches flip back.',
    visual: 'match' as const,
  },
  {
    title: 'Score & earn',
    body: 'Fewer moves = higher score. Win to earn $BONGA and unlock bigger grids.',
    visual: 'score' as const,
  },
];

function TutorialVisual({ type, accent }: { type: (typeof STEPS)[number]['visual']; accent: string }) {
  if (type === 'flip') {
    return (
      <div className="memory-tutorial-demo" aria-hidden>
        <div className="memory-tutorial-card memory-tutorial-card--back">?</div>
        <motion.div
          className="memory-tutorial-card memory-tutorial-card--front"
          style={{ borderColor: accent, boxShadow: `0 0 20px ${accent}44` }}
          initial={{ rotateY: 90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 1.2 }}
        >
          🚀
        </motion.div>
        <span className="memory-tutorial-finger">👆</span>
      </div>
    );
  }

  if (type === 'match') {
    return (
      <div className="memory-tutorial-demo memory-tutorial-demo--row" aria-hidden>
        {['🧠', '🧠', '✨', '🌟'].map((emoji, i) => (
          <div
            key={i}
            className={`memory-tutorial-card memory-tutorial-card--mini ${
              i < 2 ? 'memory-tutorial-card--matched' : ''
            }`}
            style={i < 2 ? { borderColor: '#4ade80' } : undefined}
          >
            {i < 2 ? emoji : '?'}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="memory-tutorial-score" aria-hidden>
      <div>
        <span className="memory-tutorial-score-label">Moves</span>
        <strong>8</strong>
      </div>
      <div>
        <span className="memory-tutorial-score-label">Score</span>
        <strong style={{ color: accent }}>1,240</strong>
      </div>
      <div className="memory-tutorial-bonga-pill">+82 $BONGA</div>
    </div>
  );
}

export function MemoryTutorial({ open, theme = 'cosmic', onComplete }: MemoryTutorialProps) {
  const accent = THEME_ACCENT[theme];
  const [stepIndex, setStepIndex] = useState(0);
  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      setStepIndex(0);
      onComplete();
      return;
    }
    setStepIndex((i) => i + 1);
  };

  const handleSkip = () => {
    setStepIndex(0);
    onComplete();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="memory-tutorial-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="How to play GrokSight Memory"
        >
          <motion.div
            className="memory-tutorial-panel memory-tutorial-panel--short"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            key={stepIndex}
          >
            <p className="memory-tutorial-eyebrow">How to play</p>
            <h2 className="memory-tutorial-heading">{step.title}</h2>

            <div className="memory-tutorial-progress-dots" aria-hidden>
              {STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`memory-tutorial-progress-dot ${i === stepIndex ? 'is-active' : ''} ${i < stepIndex ? 'is-done' : ''}`}
                />
              ))}
            </div>

            <TutorialVisual type={step.visual} accent={accent} />
            <p className="memory-tutorial-step-text">{step.body}</p>

            <div className="memory-tutorial-actions">
              <button type="button" className="memory-tutorial-skip" onClick={handleSkip}>
                Skip
              </button>
              <button
                type="button"
                className="memory-tutorial-start"
                style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}
                onClick={handleNext}
              >
                {isLast ? "Got it — let's play!" : 'Next'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}