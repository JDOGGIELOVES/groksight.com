"use client";

import React, { useState, useEffect } from 'react';
import { Play, Square } from 'lucide-react';

interface Props {
  isPlaying?: boolean;
  onToggle?: () => void;
}

export function LiveRadioPlayer({ isPlaying: externalPlaying, onToggle }: Props) {
  const [playing, setPlaying] = useState(false);

  const isPlaying = externalPlaying ?? playing;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setPlaying(!playing);
      // In a real integration, this would call the global audio manager
      if (!playing) {
        console.log('%c[GrokSight] Starting House Attack Radio stream (live)', 'color:#ff6b00');
      } else {
        console.log('%c[GrokSight] Stopping radio stream', 'color:#ff6b00');
      }
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-zinc-950/70 p-5 text-center max-w-[340px] mx-auto">
      <div className="flex items-center justify-center gap-2 mb-1 text-orange-400">
        <span className="text-[10px] font-mono tracking-[2px] uppercase">LIVE 24/7</span>
      </div>
      <div className="font-semibold tracking-tight text-xl mb-1">House Attack Radio</div>
      <div className="text-xs text-white/50 mb-4">Underground house • tech house • deep house • techno</div>

      <button
        onClick={handleToggle}
        className={`w-full max-w-[240px] mx-auto flex items-center justify-center gap-2 px-8 py-3 rounded-2xl font-semibold text-base transition-all active:scale-[0.985] ${isPlaying ? 'bg-red-500/90 hover:bg-red-600 text-white' : 'bg-orange-500 text-black hover:bg-orange-400'}`}
      >
        {isPlaying ? (
          <><Square className="h-4 w-4" /> STOP RADIO</>
        ) : (
          <><Play className="h-4 w-4" /> PLAY LIVE RADIO</>
        )}
      </button>

      {isPlaying && (
        <div className="text-[10px] text-orange-400 mt-2 font-mono">● STREAMING LIVE FROM RADIO.GARDEN</div>
      )}
    </div>
  );
}
