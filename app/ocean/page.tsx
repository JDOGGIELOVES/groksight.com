"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiveRadioPlayer } from '@/components/audio/LiveRadioPlayer';
import { SkinSwitcher } from '@/components/SkinSwitcher';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { toast } from 'sonner';
import Link from 'next/link';

interface Card {
  id: number;
  value: string;
  flipped: boolean;
  matched: boolean;
}

interface AudioLayer {
  id: number;
  oscillator: OscillatorNode;
  gain: GainNode;
  type: string;
}

interface WalletState {
  connected: boolean;
  address: string;
  bongaBalance: number;
}

const CARD_THEMES = [
  { value: 'GROK', label: 'Grok Sub AI', emoji: '🤖', color: '#5eead4' },
  { value: 'SUBMARINE', label: 'Deep Sub', emoji: '🛸', color: '#38bdf8' },
  { value: 'FISH', label: 'Tropical Fish', emoji: '🐠', color: '#f9a8d4' },
  { value: 'TURTLE', label: 'Sea Turtle', emoji: '🐢', color: '#4ade80' },
  { value: 'DOLPHIN', label: 'Dolphin', emoji: '🐬', color: '#7dd3fc' },
  { value: 'JELLY', label: 'Jellyfish', emoji: '🪼', color: '#e879f9' },
  { value: 'OCTOPUS', label: 'Octopus', emoji: '🐙', color: '#fb7185' },
  { value: 'SHARK', label: 'Reef Shark', emoji: '🦈', color: '#94a3b8' },
  { value: 'CORAL', label: 'Coral Reef', emoji: '🪸', color: '#fb923c' },
  { value: 'TREASURE', label: 'Sunken Chest', emoji: '💎', color: '#fde047' },
  { value: 'SEAHORSE', label: 'Seahorse', emoji: '🐚', color: '#f472b6' },
  { value: 'STARFISH', label: 'Starfish', emoji: '⭐', color: '#fcd34d' },
];

const SOUND_LAYERS = [
  { name: 'bubble-trail', freq: 320, waveform: 'sine', filter: 1800 },
  { name: 'whale-song', freq: 42, waveform: 'sine', filter: 220 },
  { name: 'gentle-wave', freq: 85, waveform: 'triangle', filter: 380 },
  { name: 'fish-chirp', freq: 520, waveform: 'sine', filter: 2400 },
  { name: 'coral-hum', freq: 156, waveform: 'triangle', filter: 600 },
  { name: 'depth-echo', freq: 68, waveform: 'sine', filter: 320 },
];

const DIFFICULTIES = {
  easy: { size: 4, cards: 8, label: '4×4 Shallow Reef' },
  medium: { size: 5, cards: 10, label: '5×5 Coral Garden' },
  hard: { size: 6, cards: 12, label: '6×6 Deep Trench' },
};

const BUBBLES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${(i * 2.8) % 100}%`,
  size: 6 + (i % 5) * 4,
  delay: `${(i * 0.35) % 6}s`,
  duration: `${5 + (i % 8) * 1.2}s`,
}));

const KELP = [
  { left: '4%', delay: '0s' },
  { left: '18%', delay: '0.8s' },
  { left: '42%', delay: '1.2s' },
  { left: '68%', delay: '0.4s' },
  { left: '84%', delay: '1.6s' },
  { left: '92%', delay: '0.2s' },
];

export default function OceanMemory() {
  const { publicKey, connected } = useWallet();
  const connection = useRef(new Connection('https://api.devnet.solana.com'));

  const [gameState, setGameState] = useState<'title' | 'playing' | 'won'>('title');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const [audioLayers, setAudioLayers] = useState<AudioLayer[]>([]);
  const [isMuted, setIsMuted] = useState(false);

  const [walletState, setWalletState] = useState<WalletState>({
    connected: false,
    address: '',
    bongaBalance: 1247,
  });
  const [isClaiming, setIsClaiming] = useState(false);

  const [depthCredits, setDepthCredits] = useState(3);
  const [tideStreak, setTideStreak] = useState(5);
  const [reefSync, setReefSync] = useState(42);
  const [showDolphinWin, setShowDolphinWin] = useState(false);

  useEffect(() => {
    if (connected && publicKey) {
      const address = publicKey.toBase58();
      setWalletState((prev) => ({
        ...prev,
        connected: true,
        address: `${address.slice(0, 4)}...${address.slice(-4)}`,
      }));
    } else {
      setWalletState((prev) => ({ ...prev, connected: false }));
    }
  }, [connected, publicKey]);

  useEffect(() => {
    localStorage.setItem('gs-preferred-skin', 'ocean');
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playOceanBubble = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    o.type = 'sine';
    o.frequency.setValueAtTime(680 + Math.random() * 280, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(220 + Math.random() * 80, ctx.currentTime + 0.12);

    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 1.2;

    g.gain.setValueAtTime(0.035, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

    o.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.14);
  }, [isMuted, getAudioContext]);

  const startNewLayer = useCallback((layerType: string) => {
    if (isMuted) return;

    const ctx = getAudioContext();
    const layerConfig = SOUND_LAYERS.find((l) => l.name === layerType) || SOUND_LAYERS[0];

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    oscillator.type = layerConfig.waveform as OscillatorType;
    oscillator.frequency.value = layerConfig.freq + Math.random() * 20 - 10;

    filter.type = 'lowpass';
    filter.frequency.value = layerConfig.filter;
    filter.Q.value = 1.8;

    gain.gain.value = 0;
    const now = ctx.currentTime;
    const targetGain = 0.04 + audioLayers.length * 0.012;
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.6);
    gain.gain.linearRampToValueAtTime(targetGain * 0.7, now + 3.5);

    if (layerConfig.name === 'whale-song') {
      oscillator.frequency.setValueAtTime(layerConfig.freq, now);
      oscillator.frequency.linearRampToValueAtTime(layerConfig.freq * 1.15, now + 2.5);
      oscillator.frequency.linearRampToValueAtTime(layerConfig.freq * 0.92, now + 5);
    }

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(now);

    const newLayer: AudioLayer = {
      id: Date.now() + Math.random(),
      oscillator,
      gain,
      type: layerConfig.name,
    };

    setAudioLayers((prev) => [...prev, newLayer]);

    if (audioLayers.length > 5) {
      setTimeout(() => fadeLayer(newLayer.id), 1200);
    }
  }, [audioLayers.length, isMuted, getAudioContext]);

  const fadeLayer = useCallback((layerId: number) => {
    setAudioLayers((prev) => {
      const layer = prev.find((l) => l.id === layerId);
      if (!layer) return prev;

      const ctx = getAudioContext();
      const now = ctx.currentTime;
      try {
        layer.gain.gain.linearRampToValueAtTime(0.001, now + 1.2);
        setTimeout(() => {
          try { layer.oscillator.stop(); } catch { /* noop */ }
        }, 1300);
      } catch { /* noop */ }

      return prev.filter((l) => l.id !== layerId);
    });
  }, [getAudioContext]);

  const clearAllLayers = useCallback(() => {
    audioLayers.forEach((layer) => {
      try {
        const ctx = getAudioContext();
        layer.gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        setTimeout(() => {
          try { layer.oscillator.stop(); } catch { /* noop */ }
        }, 900);
      } catch { /* noop */ }
    });
    setAudioLayers([]);
  }, [audioLayers, getAudioContext]);

  const generateCards = useCallback((size: number) => {
    const numPairs = (size * size) / 2;
    const selectedThemes = [...CARD_THEMES].sort(() => Math.random() - 0.5).slice(0, numPairs);

    const cardPairs = selectedThemes.flatMap((theme, index) => [
      { id: index * 2, value: theme.value, flipped: false, matched: false },
      { id: index * 2 + 1, value: theme.value, flipped: false, matched: false },
    ]);

    for (let i = cardPairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
    }

    return cardPairs;
  }, []);

  const startGame = useCallback((diff: 'easy' | 'medium' | 'hard') => {
    const config = DIFFICULTIES[diff];
    setDifficulty(diff);
    setCards(generateCards(config.size));
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setScore(0);
    setGameState('playing');
    clearAllLayers();
    playOceanBubble();
    toast.success(`Diving into ${config.label}`, {
      description: 'Match sea creatures. Every miss adds gentle ocean sounds to the depths.',
    });
  }, [generateCards, clearAllLayers, playOceanBubble]);

  const handleWin = useCallback((finalMoves: number) => {
    const baseScore = 1200 - finalMoves * 25;
    const bonus = Math.max(0, 600 - moves * 8);
    const totalScore = Math.max(420, baseScore + bonus + streak * 40);

    setScore(totalScore);
    setGameState('won');
    setShowDolphinWin(true);

    setTimeout(() => {
      setShowDolphinWin(false);
      setReefSync((p) => Math.min(100, p + 18));
      const reward = Math.floor(totalScore / 4) + (depthCredits > 0 ? 120 : 80);
      setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
      toast.success(`REEF SYNC COMPLETE! +${reward} $BONGA`, {
        description: `Cleared in ${finalMoves} moves. The ocean remembers you.`,
        duration: 6000,
      });
      clearAllLayers();
    }, 2800);
  }, [moves, streak, depthCredits, clearAllLayers]);

  const flipCard = useCallback((cardId: number) => {
    if (isProcessing || flippedCards.length === 2) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    playOceanBubble();

    const newFlipped = [...flippedCards, cardId];
    const newCards = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));

    setCards(newCards);
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setIsProcessing(true);
      setMoves((m) => m + 1);

      const [firstId, secondId] = newFlipped;
      const firstCard = newCards.find((c) => c.id === firstId)!;
      const secondCard = newCards.find((c) => c.id === secondId)!;

      if (firstCard.value === secondCard.value) {
        setTimeout(() => {
          const matchedCards = newCards.map((c) =>
            c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
          );

          setCards(matchedCards);
          setFlippedCards([]);
          setMatches((m) => m + 1);
          setScore((s) => s + 120 - moves * 2);

          if (audioLayers.length > 0) {
            const randomLayer = audioLayers[Math.floor(Math.random() * audioLayers.length)];
            fadeLayer(randomLayer.id);
          }

          const totalMatches = newCards.length / 2;
          if (matches + 1 === totalMatches) {
            handleWin(moves + 1);
          }
          setIsProcessing(false);
        }, 700);
      } else {
        const randomLayerType = SOUND_LAYERS[Math.floor(Math.random() * SOUND_LAYERS.length)].name;
        startNewLayer(randomLayerType);

        setTimeout(() => {
          const resetCards = newCards.map((c) =>
            c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
          );
          setCards(resetCards);
          setFlippedCards([]);
          setIsProcessing(false);
        }, 900);
      }
    }
  }, [flippedCards, cards, moves, matches, audioLayers, startNewLayer, fadeLayer, isProcessing, handleWin, playOceanBubble]);

  const claimRewards = useCallback(async () => {
    if (!connected || !publicKey) {
      toast.error('Connect Phantom Wallet to claim $BONGA');
      return;
    }

    const claimAmount = Math.floor(score / 3) + 25;
    setIsClaiming(true);

    try {
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey('11111111111111111111111111111111'),
          lamports: Math.floor(claimAmount * 0.001 * LAMPORTS_PER_SOL),
        })
      );

      const { blockhash } = await connection.current.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      await new Promise((resolve) => setTimeout(resolve, 1450));

      setWalletState((prev) => ({
        ...prev,
        bongaBalance: prev.bongaBalance + claimAmount,
      }));

      toast.success(`Claimed +${claimAmount} $BONGA to your vault!`);
      setScore(0);
      setGameState('title');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Wallet rejected or network issue.';
      toast.error('Claim failed', { description: message });
    } finally {
      setIsClaiming(false);
    }
  }, [connected, publicKey, score]);

  const claimDepthCredit = useCallback(() => {
    if (depthCredits <= 0) {
      toast.error('Depth credits exhausted for today');
      return;
    }
    const reward = 65 + Math.floor(tideStreak / 2) * 8;
    setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
    setDepthCredits((d) => d - 1);
    setTideStreak((s) => s + 1);
    setReefSync((p) => Math.min(100, p + 6));
    toast.success(`Tide uplink synced! +${reward} $BONGA`);
  }, [depthCredits, tideStreak]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key === 'r' || e.key === 'R') && gameState === 'playing') {
        setGameState('title');
        clearAllLayers();
      }
      if (e.key.toLowerCase() === 'm') {
        setIsMuted((m) => !m);
        if (!isMuted) clearAllLayers();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState, isMuted, clearAllLayers]);

  const currentConfig = DIFFICULTIES[difficulty];
  const progress = Math.floor((matches / currentConfig.cards) * 100);

  return (
    <div className="ocean-bg min-h-screen text-white selection:bg-teal-500/30 relative">
      <div className="ocean-rays" aria-hidden="true" />
      <div className="ocean-reef" aria-hidden="true" />
      {KELP.map((k, i) => (
        <div
          key={i}
          className="ocean-kelp"
          style={{ left: k.left, animationDelay: k.delay }}
          aria-hidden="true"
        />
      ))}
      <div className="ocean-bubbles" aria-hidden="true">
        {BUBBLES.map((bubble) => (
          <div
            key={bubble.id}
            className="ocean-bubble"
            style={{
              left: bubble.left,
              width: bubble.size,
              height: bubble.size,
              animationDelay: bubble.delay,
              animationDuration: bubble.duration,
            }}
          />
        ))}
      </div>

      <header className="border-b border-teal-400/25 bg-[#0c4a6e]/70 backdrop-blur-xl sticky top-0 z-50 relative">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl relative">
                <span className="absolute -top-1 -right-1 text-lg">🤖</span>
                🛟
              </div>
              <div>
                <div className="font-semibold tracking-[-1.5px] text-3xl ocean-title-text">GrokSight Memory</div>
                <div className="text-[10px] text-teal-300 font-mono -mt-1 tracking-[0.2em]">UNDERWATER OCEAN</div>
              </div>
            </div>
            <div className="hidden sm:block text-xs text-white/40 font-mono pl-3 border-l border-teal-400/20">
              groksight.com
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-400/30 text-xs">
              <div className="w-2 h-2 bg-cyan-300 rounded-full animate-pulse" />
              {walletState.connected ? 'PHANTOM LINKED' : 'GUEST MODE'}
            </div>

            <WalletMultiButton className="wallet-btn !bg-teal-500/10 hover:!bg-teal-500/20 !text-sm !px-5 !py-2 rounded-full border border-teal-400/30" />

            {walletState.connected && (
              <div className="text-right text-xs leading-tight">
                <div className="font-mono text-cyan-300">{walletState.address}</div>
                <div className="text-white/60">{walletState.bongaBalance.toLocaleString()} $BONGA</div>
              </div>
            )}

            <Link href="/cosmic" onClick={() => localStorage.setItem('gs-preferred-skin', 'cosmic')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs text-orange-300 hover:bg-orange-500/20 transition">
              🚀 Cosmic
            </Link>
            <Link href="/game/farm" onClick={() => localStorage.setItem('gs-preferred-skin', 'farm')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-400/30 text-xs text-green-300 hover:bg-green-500/20 transition">
              🌾 Farm
            </Link>
            <Link href="/cyberpunk" onClick={() => localStorage.setItem('gs-preferred-skin', 'cyberpunk')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-fuchsia-500/10 border border-fuchsia-400/30 text-xs text-fuchsia-300 hover:bg-fuchsia-500/20 transition">
              🌃 Cyber
            </Link>
            <Link href="/dino" onClick={() => localStorage.setItem('gs-preferred-skin', 'dino')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lime-600/10 border border-lime-500/30 text-xs text-lime-200 hover:bg-lime-600/20 transition">
              🦖 Dino
            </Link>
            <Link href="/safari" onClick={() => localStorage.setItem('gs-preferred-skin', 'safari')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600/10 border border-emerald-500/30 text-xs text-emerald-200 hover:bg-emerald-600/20 transition">
              🦁 Safari
            </Link>
            <Link href="/" className="hidden md:inline-flex px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:bg-white/10 transition">
              All Skins
            </Link>

            <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-full hover:bg-teal-500/20 transition" title={isMuted ? 'Unmute ocean layers' : 'Mute audio layers'}>
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1080px] mx-auto px-6 pt-8 pb-24 relative z-10">
        {gameState === 'title' && (
          <div className="text-center pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-200 text-xs tracking-[3px] mb-4">
              DEEP SEA · CORAL REEFS · GENTLE TIDES
            </div>

            <div className="flex justify-center mb-6">
              <div className="relative inline-flex items-center justify-center w-28 h-28 rounded-full bg-gradient-to-br from-cyan-500/30 to-teal-700/40 border-2 border-cyan-300/40 shadow-[0_0_40px_rgba(45,212,191,0.25)]">
                <span className="text-5xl">🛟</span>
                <span className="absolute -top-2 -right-1 text-3xl">🤖</span>
                <span className="absolute -bottom-1 text-lg animate-pulse">🫧</span>
              </div>
            </div>

            <h1 className="text-6xl md:text-[88px] font-semibold tracking-[-4px] leading-none mb-2">
              <span className="ocean-title-text">GrokSight</span>
              <br />
              <span className="text-white">Memory</span>
            </h1>
            <p className="text-xl text-cyan-200/90 mb-8 tracking-tight ocean-sub-glow">Dive Deep with Grok Sub AI</p>

            <p className="text-lg text-white/70 max-w-md mx-auto mb-10">
              Match colorful sea life across calm coral reefs. Every mismatch layers bubbles,
              whale songs, gentle waves, and fish chirps into the deep.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
              {Object.entries(DIFFICULTIES).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => startGame(key as 'easy' | 'medium' | 'hard')}
                  className="px-10 py-4 rounded-2xl border border-teal-400/40 bg-teal-500/10 hover:border-cyan-300/70 hover:bg-cyan-500/10 hover:shadow-[0_0_24px_rgba(45,212,191,0.2)] transition-all text-lg font-medium"
                >
                  {config.label}
                  <div className="text-xs text-white/40 font-mono mt-0.5">{config.size}×{config.size}</div>
                </button>
              ))}
            </div>

            <div className="mb-14">
              <SkinSwitcher active="ocean" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <button type="button" onClick={claimDepthCredit} className="cursor-pointer group p-5 border border-teal-400/25 hover:border-cyan-300/50 rounded-2xl bg-[#0c4a6e]/50 transition-all text-left">
                <div className="text-cyan-300 text-xs tracking-widest">DEPTH CREDITS</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{depthCredits}<span className="text-lg align-super text-white/40">/3</span></div>
                <div className="text-sm mt-1.5 text-white/60 group-hover:text-white">Sync tide →</div>
              </button>
              <div className="p-5 border border-teal-400/25 rounded-2xl bg-[#0c4a6e]/50">
                <div className="text-pink-300 text-xs tracking-widest">TIDE STREAK</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{tideStreak} <span className="text-lg align-super">days</span></div>
                <div className="text-sm mt-1.5 text-white/60">+8 $BONGA per day</div>
              </div>
              <div className="p-5 border border-teal-400/25 rounded-2xl bg-[#0c4a6e]/50">
                <div className="text-yellow-300 text-xs tracking-widest">REEF SYNC</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <div className="text-4xl font-semibold tabular-nums">{reefSync}</div>
                  <div className="text-xl text-white/60">/100</div>
                </div>
                <div className="h-1.5 bg-white/10 rounded mt-3 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-teal-400 via-cyan-300 to-pink-400 rounded" style={{ width: `${reefSync}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {gameState !== 'title' && (
          <>
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="text-xs tracking-[2px] text-cyan-300 mb-1">OCEAN DIVE RUN</div>
                <div className="text-4xl font-semibold tracking-tight ocean-sub-glow">GrokSight Memory</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm text-white/50">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-teal-300">{score}</div>
              </div>
            </div>

            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="relative mx-auto max-w-[720px]">
              <div
                className="grid gap-3 p-5 bg-[#0c4a6e]/55 border border-teal-400/30 rounded-3xl shadow-[0_0_40px_rgba(45,212,191,0.12),inset_0_0_30px_rgba(186,230,253,0.06)]"
                style={{ gridTemplateColumns: `repeat(${currentConfig.size}, 1fr)` }}
              >
                {cards.map((card) => {
                  const theme = CARD_THEMES.find((t) => t.value === card.value)!;
                  return (
                    <div
                      key={card.id}
                      className={`card ${card.flipped || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
                      onClick={() => flipCard(card.id)}
                    >
                      <div className="card-inner">
                        <div className="card-front ocean-card-front flex items-center justify-center">
                          <span className="text-4xl text-cyan-200/50" style={{ textShadow: '0 0 12px #5eead4' }}>🫧</span>
                        </div>
                        <div
                          className="card-back ocean-card-back ocean-glow flex-col gap-1 text-center"
                          style={{ borderColor: theme.color, boxShadow: `0 0 22px ${theme.color}55, inset 0 0 18px ${theme.color}22` }}
                        >
                          <div className="text-5xl mb-0.5">{theme.emoji}</div>
                          <div className="text-[10px] font-mono tracking-widest" style={{ color: theme.color }}>{theme.label}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between text-xs text-cyan-300/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.cards}</div>
                <div>LAYERS {audioLayers.length} · {progress}% REEF SYNC</div>
              </div>
            </div>

            <div className="flex justify-center gap-3 mt-10 flex-wrap">
              <button onClick={() => { setGameState('title'); clearAllLayers(); }} className="px-8 py-2.5 text-sm rounded-2xl border border-teal-400/30 hover:bg-teal-500/10">
                SURFACE
              </button>
              <button onClick={() => startGame(difficulty)} className="px-8 py-2.5 text-sm rounded-2xl border border-cyan-300/30 hover:bg-cyan-500/10">
                RESTART {currentConfig.label}
              </button>
              {walletState.connected && score > 60 && (
                <button onClick={claimRewards} disabled={isClaiming} className="px-8 py-2.5 text-sm rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-300 text-[#0c4a6e] font-medium disabled:opacity-70">
                  {isClaiming ? 'CLAIMING...' : `CLAIM ${Math.floor(score / 3) + 25} $BONGA`}
                </button>
              )}
            </div>
          </>
        )}

        <AnimatePresence>
          {showDolphinWin && (
            <div className="rocket-container">
              <div className="relative">
                <motion.div
                  className="text-[100px] ocean-win-dolphin"
                  initial={{ y: 60, x: 0, scale: 0.8 }}
                  animate={{ y: -320, x: 40, scale: 1.05 }}
                  transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  🐬
                </motion.div>
                <motion.div
                  className="absolute text-5xl ocean-win-dolphin"
                  style={{ left: '30%', bottom: -20 }}
                  initial={{ y: 40, opacity: 0.6 }}
                  animate={{ y: -280, opacity: 1 }}
                  transition={{ duration: 2.8, ease: 'easeOut', delay: 0.15 }}
                >
                  🤖
                </motion.div>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-5xl text-cyan-300" style={{ textShadow: '0 0 20px #5eead4' }}>✨</div>
                {Array.from({ length: 28 }).map((_, i) => (
                  <div
                    key={i}
                    className="particle"
                    style={{
                      left: `${35 + Math.random() * 30}%`,
                      bottom: -10,
                      animationDelay: `${Math.random() * 900}ms`,
                      background: i % 3 === 0 ? '#5eead4' : i % 3 === 1 ? '#bae6fd' : '#f9a8d4',
                      borderRadius: '50%',
                      width: 6 + (i % 4) * 3,
                      height: 6 + (i % 4) * 3,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-center text-[10px] text-teal-400/40 pb-10 font-mono tracking-widest relative z-10">
        GROKSIGHT.COM — UNDERWATER OCEAN — POWERED BY GROK SUB AI
      </div>
    </div>
  );
}