"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Square } from 'lucide-react';

const HOUSE_ATTACK_STREAM = '/api/radio/house-attack';

interface Props {
  isPlaying?: boolean;
  onToggle?: () => void;
}

export function LiveRadioPlayer({ isPlaying: externalPlaying, onToggle }: Props) {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isControlled = externalPlaying !== undefined;
  const isPlaying = isControlled ? externalPlaying : playing;

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    audioRef.current = null;
    if (!isControlled) setPlaying(false);
    setLoading(false);
  }, [isControlled]);

  const start = useCallback(async () => {
    setError(null);
    setLoading(true);

    const audio = new Audio(HOUSE_ATTACK_STREAM);
    audioRef.current = audio;

    const onPlaying = () => {
      setLoading(false);
      if (!isControlled) setPlaying(true);
    };

    const onError = () => {
      setLoading(false);
      setError('Could not connect to House Attack Radio. Try again.');
      stop();
    };

    audio.addEventListener('playing', onPlaying, { once: true });
    audio.addEventListener('error', onError, { once: true });

    try {
      await audio.play();
    } catch (err) {
      setLoading(false);
      const blocked = err instanceof DOMException && err.name === 'NotAllowedError';
      setError(
        blocked
          ? 'Tap PLAY again to start audio in your browser.'
          : 'Could not start playback. Try again.'
      );
      stop();
    }
  }, [isControlled, stop]);

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
      return;
    }

    if (isPlaying || loading) {
      stop();
      return;
    }

    void start();
  };

  useEffect(() => () => stop(), [stop]);

  return (
    <div className="rounded-3xl border border-white/10 bg-zinc-950/70 p-5 text-center max-w-[340px] mx-auto">
      <div className="flex items-center justify-center gap-2 mb-1 text-orange-400">
        <span className="text-[10px] font-mono tracking-[2px] uppercase">LIVE 24/7</span>
      </div>
      <div className="font-semibold tracking-tight text-xl mb-1">House Attack Radio</div>
      <div className="text-xs text-white/50 mb-4">Underground house • tech house • deep house • techno</div>

      <button
        onClick={handleToggle}
        disabled={loading}
        className={`w-full max-w-[240px] mx-auto flex items-center justify-center gap-2 px-8 py-3 rounded-2xl font-semibold text-base transition-all active:scale-[0.985] disabled:opacity-70 ${isPlaying ? 'bg-red-500/90 hover:bg-red-600 text-white' : 'bg-orange-500 text-black hover:bg-orange-400'}`}
      >
        {loading ? (
          <>Connecting…</>
        ) : isPlaying ? (
          <><Square className="h-4 w-4" /> STOP RADIO</>
        ) : (
          <><Play className="h-4 w-4" /> PLAY LIVE RADIO</>
        )}
      </button>

      {isPlaying && !error && (
        <div className="text-[10px] text-orange-400 mt-2 font-mono">● STREAMING LIVE FROM RADIO.GARDEN</div>
      )}

      {error && (
        <div className="text-[10px] text-red-400 mt-2 font-mono">{error}</div>
      )}
    </div>
  );
}