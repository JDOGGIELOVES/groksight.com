"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
  { value: 'GROK', label: 'Neon Grok', emoji: '🧠', color: '#ff2d95' },
  { value: 'XAI', label: 'Holo xAI', emoji: '◇', color: '#00f5ff' },
  { value: 'FLYCAR', label: 'Flying Car', emoji: '🛸', color: '#b026ff' },
  { value: 'CYBERCAT', label: 'Cyber Cat', emoji: '🐱‍👤', color: '#ff6b2b' },
  { value: 'HACKER', label: 'Hacker UI', emoji: '💻', color: '#00f5ff' },
  { value: 'MEGATOWER', label: 'Megabuilding', emoji: '🏙️', color: '#b026ff' },
  { value: 'NEONSIGN', label: 'Neon Sign', emoji: '📛', color: '#ff2d95' },
  { value: 'DATARAIN', label: 'Digital Rain', emoji: '💚', color: '#39ff14' },
  { value: 'DRONE', label: 'Sky Drone', emoji: '🤖', color: '#00f5ff' },
  { value: 'SYNTH', label: 'Synthwave', emoji: '🎹', color: '#ff6b2b' },
  { value: 'GLITCH', label: 'Glitch Core', emoji: '⚡', color: '#ff2d95' },
  { value: 'NEONFOX', label: 'Neon Fox', emoji: '🦊', color: '#b026ff' },
];

const SOUND_LAYERS = [
  { name: 'synth-whoosh', freq: 180, waveform: 'sawtooth', filter: 2400 },
  { name: 'digital-beep', freq: 880, waveform: 'square', filter: 3200 },
  { name: 'cyber-hum', freq: 72, waveform: 'triangle', filter: 420 },
  { name: 'neon-pulse', freq: 440, waveform: 'sine', filter: 1600 },
  { name: 'data-stream', freq: 660, waveform: 'square', filter: 2800 },
  { name: 'bass-drop', freq: 48, waveform: 'sawtooth', filter: 280 },
];

const DIFFICULTIES = {
  easy: { size: 4, cards: 8, label: '4×4 Street Level' },
  medium: { size: 5, cards: 10, label: '5×5 Mid-Rise' },
  hard: { size: 6, cards: 12, label: '6×6 Sky District' },
};

const RAIN_DROPS = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  left: `${(i * 2.1) % 100}%`,
  delay: `${(i * 0.13) % 2}s`,
  duration: `${0.55 + (i % 7) * 0.12}s`,
}));

const BUILDINGS = [
  { left: '2%', width: '8%', height: '28%' },
  { left: '12%', width: '6%', height: '42%' },
  { left: '22%', width: '10%', height: '55%' },
  { left: '36%', width: '7%', height: '38%' },
  { left: '48%', width: '12%', height: '68%' },
  { left: '64%', width: '8%', height: '48%' },
  { left: '76%', width: '9%', height: '58%' },
  { left: '88%', width: '7%', height: '35%' },
];

export default function CyberpunkMemory() {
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

  const [neonCredits, setNeonCredits] = useState(3);
  const [hackStreak, setHackStreak] = useState(5);
  const [citySync, setCitySync] = useState(38);
  const [showFlycarWin, setShowFlycarWin] = useState(false);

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
    localStorage.setItem('gs-preferred-skin', 'cyberpunk');
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playCyberBlip = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = 1200 + Math.random() * 400;
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.08);
  }, [isMuted, getAudioContext]);

  const startNewLayer = useCallback((layerType: string) => {
    if (isMuted) return;

    const ctx = getAudioContext();
    const layerConfig = SOUND_LAYERS.find((l) => l.name === layerType) || SOUND_LAYERS[0];

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    oscillator.type = layerConfig.waveform as OscillatorType;
    oscillator.frequency.value = layerConfig.freq + Math.random() * 30 - 15;

    filter.type = 'bandpass';
    filter.frequency.value = layerConfig.filter;
    filter.Q.value = 2.5;

    gain.gain.value = 0;
    const now = ctx.currentTime;
    gain.gain.linearRampToValueAtTime(0.1 + audioLayers.length * 0.025, now + 0.35);
    gain.gain.linearRampToValueAtTime(0.06, now + 2.8);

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
      setTimeout(() => fadeLayer(newLayer.id), 900);
    }
  }, [audioLayers.length, isMuted, getAudioContext]);

  const fadeLayer = useCallback((layerId: number) => {
    setAudioLayers((prev) => {
      const layer = prev.find((l) => l.id === layerId);
      if (!layer) return prev;

      const ctx = getAudioContext();
      const now = ctx.currentTime;
      try {
        layer.gain.gain.linearRampToValueAtTime(0.001, now + 0.9);
        setTimeout(() => {
          try { layer.oscillator.stop(); } catch { /* noop */ }
        }, 1000);
      } catch { /* noop */ }

      return prev.filter((l) => l.id !== layerId);
    });
  }, [getAudioContext]);

  const clearAllLayers = useCallback(() => {
    audioLayers.forEach((layer) => {
      try {
        const ctx = getAudioContext();
        layer.gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        setTimeout(() => {
          try { layer.oscillator.stop(); } catch { /* noop */ }
        }, 700);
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
    playCyberBlip();
    toast.success(`Entering ${config.label}`, {
      description: 'Match neon icons. Every miss adds synth chaos to the city.',
    });
  }, [generateCards, clearAllLayers, playCyberBlip]);

  const handleWin = useCallback((finalMoves: number) => {
    const baseScore = 1200 - finalMoves * 25;
    const bonus = Math.max(0, 600 - moves * 8);
    const totalScore = Math.max(420, baseScore + bonus + streak * 40);

    setScore(totalScore);
    setGameState('won');
    setShowFlycarWin(true);

    setTimeout(() => {
      setShowFlycarWin(false);
      setCitySync((p) => Math.min(100, p + 18));
      const reward = Math.floor(totalScore / 4) + (neonCredits > 0 ? 120 : 80);
      setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
      toast.success(`NEON SYNC COMPLETE! +${reward} $BONGA`, {
        description: `Cleared in ${finalMoves} moves. The city remembers you.`,
        duration: 6000,
      });
      clearAllLayers();
    }, 2650);
  }, [moves, streak, neonCredits, clearAllLayers]);

  const flipCard = useCallback((cardId: number) => {
    if (isProcessing || flippedCards.length === 2) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    playCyberBlip();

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
        }, 650);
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
        }, 850);
      }
    }
  }, [flippedCards, cards, moves, matches, audioLayers, startNewLayer, fadeLayer, isProcessing, handleWin, playCyberBlip]);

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

  const claimNeonCredit = useCallback(() => {
    if (neonCredits <= 0) {
      toast.error('Neon credits exhausted for today');
      return;
    }
    const reward = 65 + Math.floor(hackStreak / 2) * 8;
    setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
    setNeonCredits((d) => d - 1);
    setHackStreak((s) => s + 1);
    setCitySync((p) => Math.min(100, p + 6));
    toast.success(`Neon uplink synced! +${reward} $BONGA`);
  }, [neonCredits, hackStreak]);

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

  const digitalRain = useMemo(
    () => '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ'.repeat(8),
    []
  );

  return (
    <div className="cyber-bg min-h-screen text-white selection:bg-fuchsia-500/30 relative">
      <div className="cyber-skyline" aria-hidden="true">
        {BUILDINGS.map((b, i) => (
          <div
            key={i}
            className="cyber-building"
            style={{ left: b.left, width: b.width, height: b.height }}
          />
        ))}
      </div>
      <div className="cyber-grid-floor" aria-hidden="true" />
      <div className="cyber-rain" aria-hidden="true">
        {RAIN_DROPS.map((drop) => (
          <div
            key={drop.id}
            className="cyber-rain-drop"
            style={{ left: drop.left, animationDelay: drop.delay, animationDuration: drop.duration }}
          />
        ))}
      </div>
      <div className="cyber-scanlines" aria-hidden="true" />
      <div className="cyber-digital-rain" aria-hidden="true">{digitalRain}</div>

      <header className="border-b border-fuchsia-500/20 bg-black/60 backdrop-blur-xl sticky top-0 z-50 relative">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🌃</div>
              <div>
                <div className="font-semibold tracking-[-1.5px] text-3xl cyber-neon-sign">GrokSight Memory</div>
                <div className="text-[10px] text-cyan-400 font-mono -mt-1 tracking-[0.2em]">CYBERPUNK NEON CITY</div>
              </div>
            </div>
            <div className="hidden sm:block text-xs text-white/40 font-mono pl-3 border-l border-fuchsia-500/20">
              groksight.com
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-fuchsia-500/10 border border-fuchsia-400/30 text-xs">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
              {walletState.connected ? 'PHANTOM LINKED' : 'GUEST MODE'}
            </div>

            <WalletMultiButton className="wallet-btn !bg-fuchsia-500/10 hover:!bg-fuchsia-500/20 !text-sm !px-5 !py-2 rounded-full border border-fuchsia-400/30" />

            {walletState.connected && (
              <div className="text-right text-xs leading-tight">
                <div className="font-mono text-cyan-400">{walletState.address}</div>
                <div className="text-white/60">{walletState.bongaBalance.toLocaleString()} $BONGA</div>
              </div>
            )}

            <Link href="/cosmic" onClick={() => localStorage.setItem('gs-preferred-skin', 'cosmic')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs text-orange-300 hover:bg-orange-500/20 transition">
              🚀 Cosmic
            </Link>
            <Link href="/game/farm" onClick={() => localStorage.setItem('gs-preferred-skin', 'farm')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-400/30 text-xs text-green-300 hover:bg-green-500/20 transition">
              🌾 Farm
            </Link>
            <Link href="/ocean" onClick={() => localStorage.setItem('gs-preferred-skin', 'ocean')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-400/30 text-xs text-teal-200 hover:bg-teal-500/20 transition">
              🐠 Ocean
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

            <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-full hover:bg-fuchsia-500/20 transition" title={isMuted ? 'Unmute synth layers' : 'Mute audio layers'}>
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1080px] mx-auto px-6 pt-8 pb-24 relative z-10">
        {gameState === 'title' && (
          <div className="text-center pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-300 text-xs tracking-[3px] mb-4">
              NEON DISTRICT · SYNTHWAVE 2087
            </div>

            <h1 className="text-6xl md:text-[88px] font-semibold tracking-[-4px] leading-none mb-2">
              <span className="cyber-holo-text">GrokSight</span>
              <br />
              <span className="text-white">Memory</span>
            </h1>
            <p className="text-xl text-cyan-400/90 mb-8 tracking-tight cyber-neon-cyan">See the Connections in the Rain</p>

            <p className="text-lg text-white/65 max-w-md mx-auto mb-10">
              Match holographic icons across the neon megacity. Every mismatch layers synth whooshes,
              digital beeps, and cyber hums into the storm.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
              {Object.entries(DIFFICULTIES).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => startGame(key as 'easy' | 'medium' | 'hard')}
                  className="px-10 py-4 rounded-2xl border border-fuchsia-400/40 bg-fuchsia-500/10 hover:border-cyan-400/70 hover:bg-cyan-500/10 hover:shadow-[0_0_24px_rgba(0,245,255,0.2)] transition-all text-lg font-medium"
                >
                  {config.label}
                  <div className="text-xs text-white/40 font-mono mt-0.5">{config.size}×{config.size}</div>
                </button>
              ))}
            </div>

            <div className="mb-14">
              <SkinSwitcher active="cyberpunk" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <button type="button" onClick={claimNeonCredit} className="cursor-pointer group p-5 border border-fuchsia-400/25 hover:border-cyan-400/50 rounded-2xl bg-black/50 transition-all text-left">
                <div className="text-cyan-400 text-xs tracking-widest">NEON CREDITS</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{neonCredits}<span className="text-lg align-super text-white/40">/3</span></div>
                <div className="text-sm mt-1.5 text-white/60 group-hover:text-white">Sync uplink →</div>
              </button>
              <div className="p-5 border border-fuchsia-400/25 rounded-2xl bg-black/50">
                <div className="text-fuchsia-400 text-xs tracking-widest">HACK STREAK</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{hackStreak} <span className="text-lg align-super">days</span></div>
                <div className="text-sm mt-1.5 text-white/60">+8 $BONGA per day</div>
              </div>
              <div className="p-5 border border-fuchsia-400/25 rounded-2xl bg-black/50">
                <div className="text-purple-400 text-xs tracking-widest">CITY SYNC</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <div className="text-4xl font-semibold tabular-nums">{citySync}</div>
                  <div className="text-xl text-white/60">/100</div>
                </div>
                <div className="h-1.5 bg-white/10 rounded mt-3 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-fuchsia-500 via-cyan-400 to-purple-500 rounded" style={{ width: `${citySync}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {gameState !== 'title' && (
          <>
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="text-xs tracking-[2px] text-cyan-400 mb-1">NEON CITY RUN</div>
                <div className="text-4xl font-semibold tracking-tight cyber-neon-cyan">GrokSight Memory</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm text-white/50">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-fuchsia-400">{score}</div>
              </div>
            </div>

            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="relative mx-auto max-w-[720px]">
              <div
                className="grid gap-3 p-5 bg-black/55 border border-fuchsia-400/30 rounded-3xl shadow-[0_0_40px_rgba(255,45,149,0.12),inset_0_0_30px_rgba(0,245,255,0.05)]"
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
                        <div className="card-front cyber-card-front flex items-center justify-center">
                          <span className="text-4xl text-cyan-400/50" style={{ textShadow: '0 0 12px #00f5ff' }}>◈</span>
                        </div>
                        <div
                          className="card-back cyber-card-back cyber-glow flex-col gap-1 text-center"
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

              <div className="flex justify-between text-xs text-cyan-400/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.cards}</div>
                <div>LAYERS {audioLayers.length} · {progress}% SYNC</div>
              </div>
            </div>

            <div className="flex justify-center gap-3 mt-10 flex-wrap">
              <button onClick={() => { setGameState('title'); clearAllLayers(); }} className="px-8 py-2.5 text-sm rounded-2xl border border-fuchsia-400/30 hover:bg-fuchsia-500/10">
                END RUN
              </button>
              <button onClick={() => startGame(difficulty)} className="px-8 py-2.5 text-sm rounded-2xl border border-cyan-400/30 hover:bg-cyan-500/10">
                RESTART {currentConfig.label}
              </button>
              {walletState.connected && score > 60 && (
                <button onClick={claimRewards} disabled={isClaiming} className="px-8 py-2.5 text-sm rounded-2xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-black font-medium disabled:opacity-70">
                  {isClaiming ? 'CLAIMING...' : `CLAIM ${Math.floor(score / 3) + 25} $BONGA`}
                </button>
              )}
            </div>
          </>
        )}

        <AnimatePresence>
          {showFlycarWin && (
            <div className="rocket-container">
              <div className="relative">
                <motion.div
                  className="text-[100px] cyber-win-flycar"
                  initial={{ y: 80, x: -40, scale: 0.7 }}
                  animate={{ y: -360, x: 120, scale: 1.1 }}
                  transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  🚗
                </motion.div>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-5xl text-cyan-400" style={{ textShadow: '0 0 20px #00f5ff' }}>✨</div>
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="particle"
                    style={{
                      left: `${38 + Math.random() * 28}%`,
                      bottom: -10,
                      animationDelay: `${Math.random() * 800}ms`,
                      background: i % 2 === 0 ? '#ff2d95' : '#00f5ff',
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-center text-[10px] text-fuchsia-400/40 pb-10 font-mono tracking-widest relative z-10">
        GROKSIGHT.COM — CYBERPUNK NEON CITY — POWERED BY GROK
      </div>
    </div>
  );
}