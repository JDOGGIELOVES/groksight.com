'use client';

import React from 'react';
import { Play, Square } from 'lucide-react';
import { useBackgroundMusic } from '@/context/BackgroundMusicContext';
import {
  MUSIC_STATION_NAME,
  MUSIC_STATION_TAGLINE,
} from '@/lib/audio/backgroundMusic';

interface Props {
  isPlaying?: boolean;
  onToggle?: () => void;
}

export function LiveRadioPlayer({ isPlaying: externalPlaying, onToggle }: Props) {
  const { playing, loading, error, volume, start, stop, setVolume, unlockFromUserGesture } =
    useBackgroundMusic();

  const isControlled = externalPlaying !== undefined;
  const isPlaying = isControlled ? externalPlaying : playing;

  const handleToggle = () => {
    unlockFromUserGesture();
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

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    unlockFromUserGesture();
    setVolume(parseInt(e.target.value, 10) / 100);
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-zinc-950/70 p-5 text-center max-w-[340px] mx-auto">
      <div className="flex items-center justify-center gap-2 mb-1 text-orange-400">
        <span className="text-[10px] font-mono tracking-[2px] uppercase">LIVE 24/7</span>
      </div>
      <div className="font-semibold tracking-tight text-xl mb-1">{MUSIC_STATION_NAME}</div>
      <div className="text-xs text-white/50 mb-2">{MUSIC_STATION_TAGLINE}</div>
      {!isPlaying && !loading && (
        <p className="text-[10px] text-white/40 mb-4 font-mono tracking-wide">
          Music starts off — tap Play when you&apos;re ready
        </p>
      )}
      {(isPlaying || loading) && <div className="mb-4" />}

      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className={`w-full max-w-[240px] mx-auto flex items-center justify-center gap-2 px-8 py-3 rounded-2xl font-semibold text-base transition-all active:scale-[0.985] disabled:opacity-70 ${isPlaying ? 'bg-red-500/90 hover:bg-red-600 text-white' : 'bg-orange-500 text-black hover:bg-orange-400'}`}
      >
        {loading ? (
          <>Connecting…</>
        ) : isPlaying ? (
          <>
            <Square className="h-4 w-4" /> STOP MUSIC
          </>
        ) : (
          <>
            <Play className="h-4 w-4" /> PLAY MUSIC
          </>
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
          aria-label="Background music volume"
        />
      </div>

      {isPlaying && !error && (
        <div className="text-[10px] text-orange-400 mt-2 font-mono">● STREAMING LIVE</div>
      )}

      {error && <div className="text-[10px] text-red-400 mt-2 font-mono">{error}</div>}
    </div>
  );
}