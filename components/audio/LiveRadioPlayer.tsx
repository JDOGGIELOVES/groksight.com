"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Square } from 'lucide-react';

const HOUSE_ATTACK_STREAM = '/api/radio/house-attack';
const VOLUME_KEY = 'gs-volume';
const SOUND_KEY = 'gs-sound-enabled';
const DEFAULT_VOLUME = 0.75;

interface Props {
  isPlaying?: boolean;
  onToggle?: () => void;
}

function readVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_VOLUME;
  const stored = parseFloat(localStorage.getItem(VOLUME_KEY) ?? '');
  return Number.isFinite(stored) ? Math.max(0, Math.min(1, stored)) : DEFAULT_VOLUME;
}

function readSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem(SOUND_KEY);
  return stored === null ? true : stored === 'true';
}

export function LiveRadioPlayer({ isPlaying: externalPlaying, onToggle }: Props) {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isControlled = externalPlaying !== undefined;
  const isPlaying = isControlled ? externalPlaying : playing;

  useEffect(() => {
    setVolume(readVolume());
  }, []);

  const applyVolume = useCallback((audio: HTMLAudioElement, vol: number) => {
    audio.volume = Math.max(0, Math.min(1, vol));
  }, []);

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

    const vol = readVolume();
    setVolume(vol);

    const audio = new Audio(HOUSE_ATTACK_STREAM);
    applyVolume(audio, vol);
    audioRef.current = audio;

    const onPlaying = () => {
      setLoading(false);
      if (!isControlled) setPlaying(true);
      localStorage.setItem(SOUND_KEY, 'true');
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
          ? 'Tap PLAY to start audio in your browser.'
          : 'Could not start playback. Try again.'
      );
      stop();
    }
  }, [isControlled, stop, applyVolume]);

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
      return;
    }

    if (isPlaying || loading) {
      localStorage.setItem(SOUND_KEY, 'false');
      stop();
      return;
    }

    void start();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = parseInt(e.target.value, 10) / 100;
    setVolume(next);
    localStorage.setItem(VOLUME_KEY, String(next));
    if (audioRef.current) {
      applyVolume(audioRef.current, next);
    }
  };

  useEffect(() => {
    if (isControlled) return;
    if (readSoundEnabled() && readVolume() > 0) {
      // Do not autoplay — browser requires user gesture; volume pref is ready when they hit PLAY.
    }
    return () => stop();
  }, [isControlled, stop]);

  useEffect(() => {
    if (audioRef.current) {
      applyVolume(audioRef.current, volume);
    }
  }, [volume, applyVolume]);

  return (
    <div className="rounded-3xl border border-white/10 bg-zinc-950/70 p-5 text-center max-w-[340px] mx-auto">
      <div className="flex items-center justify-center gap-2 mb-1 text-orange-400">
        <span className="text-[10px] font-mono tracking-[2px] uppercase">LIVE 24/7</span>
      </div>
      <div className="font-semibold tracking-tight text-xl mb-1">House Attack Radio</div>
      <div className="text-xs text-white/50 mb-4">Underground house · tech house · deep house · techno</div>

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

      <div className="mt-4 px-1">
        <label className="flex items-center justify-between text-[10px] font-mono text-white/45 mb-1.5 tracking-wider">
          <span>VOLUME</span>
          <span>{Math.round(volume * 100)}%</span>
        </label>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(volume * 100)}
          onChange={handleVolumeChange}
          className="w-full accent-orange-500 h-1.5 cursor-pointer"
          aria-label="Radio volume"
        />
      </div>

      {isPlaying && !error && (
        <div className="text-[10px] text-orange-400 mt-2 font-mono">● STREAMING LIVE</div>
      )}

      {error && (
        <div className="text-[10px] text-red-400 mt-2 font-mono">{error}</div>
      )}
    </div>
  );
}