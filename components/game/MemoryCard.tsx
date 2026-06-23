'use client';

import { type CSSProperties, type ReactNode, useCallback, useRef } from 'react';

interface MemoryCardProps {
  flipped: boolean;
  matched: boolean;
  disabled?: boolean;
  onFlip: () => void;
  front: ReactNode;
  back: ReactNode;
  frontClassName?: string;
  backClassName?: string;
  frontStyle?: CSSProperties;
  backStyle?: CSSProperties;
}

/**
 * Touch-safe memory card — button semantics, debounced activation,
 * pointer-events disabled when matched or processing.
 */
export function MemoryCard({
  flipped,
  matched,
  disabled = false,
  onFlip,
  front,
  back,
  frontClassName = '',
  backClassName = '',
  frontStyle,
  backStyle,
}: MemoryCardProps) {
  const lastActivate = useRef(0);

  const handleActivate = useCallback(() => {
    if (matched || disabled) return;
    const now = Date.now();
    if (now - lastActivate.current < 220) return;
    lastActivate.current = now;
    onFlip();
  }, [disabled, matched, onFlip]);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      handleActivate();
    },
    [handleActivate]
  );

  const inactive = matched || disabled;

  return (
    <button
      type="button"
      aria-label="Flip card"
      aria-pressed={flipped}
      aria-disabled={inactive}
      tabIndex={inactive ? -1 : 0}
      className={`card card-touch-target w-full h-full ${flipped ? 'flipped' : ''} ${matched ? 'matched' : ''} ${inactive ? 'card-inactive' : ''}`}
      onPointerUp={handlePointerUp}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleActivate();
        }
      }}
    >
      <div className="card-inner">
        <div className={`card-front ${frontClassName}`} style={frontStyle}>{front}</div>
        <div className={`card-back ${backClassName}`} style={backStyle}>{back}</div>
      </div>
    </button>
  );
}