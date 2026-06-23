'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

const EMBER_COUNT = 28;

export function FlameEffects({ intensity = 1 }: { intensity?: number }) {
  const embers = useMemo(
    () =>
      Array.from({ length: EMBER_COUNT }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 100}%`,
        delay: (i % 7) * 0.35,
        duration: 4 + (i % 5) * 0.8,
        size: 3 + (i % 4),
      })),
    []
  );

  return (
    <div className="burn-flame-layer pointer-events-none" aria-hidden>
      <div className="burn-flame-glow" style={{ opacity: 0.35 + intensity * 0.25 }} />
      <div className="burn-flame-core" />
      {embers.map((e) => (
        <motion.span
          key={e.id}
          className="burn-ember"
          style={{
            left: e.left,
            width: e.size,
            height: e.size,
          }}
          initial={{ y: '110vh', opacity: 0, scale: 0.4 }}
          animate={{
            y: '-10vh',
            opacity: [0, 0.9, 0.6, 0],
            scale: [0.4, 1, 0.6],
            x: [0, (e.id % 2 === 0 ? 1 : -1) * 30, 0],
          }}
          transition={{
            duration: e.duration,
            delay: e.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
}