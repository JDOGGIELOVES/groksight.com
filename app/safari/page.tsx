"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiveRadioPlayer } from '@/components/audio/LiveRadioPlayer';
import { SkinSwitcher } from '@/components/SkinSwitcher';
import { SafariCardIcon } from '@/components/safari/SafariCardIcon';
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
  { value: 'GROK', label: 'Grok Safari', color: '#d97706' },
  { value: 'LION', label: 'Lion', color: '#f59e0b' },
  { value: 'TIGER', label: 'Tiger', color: '#ea580c' },
  { value: 'ELEPHANT', label: 'Elephant', color: '#78716c' },
  { value: 'GORILLA', label: 'Gorilla', color: '#57534e' },
  { value: 'PANTHER', label: 'Panther', color: '#292524' },
  { value: 'ZEBRA', label: 'Zebra', color: '#fafaf9' },
  { value: 'GIRAFFE', label: 'Giraffe', color: '#fbbf24' },
  { value: 'MONKEY', label: 'Monkey', color: '#a16207' },
  { value: 'PARROT', label: 'Parrot', color: '#22c55e' },
  { value: 'SNAKE', label: 'Snake', color: '#16a34a' },
  { value: 'CROCODILE', label: 'Crocodile', color: '#15803d' },
];

const SOUND_LAYERS = [
  { name: 'lion-roar', freq: 58, waveform: 'sawtooth', filter: 200 },
  { name: 'tiger-growl', freq: 72, waveform: 'sawtooth', filter: 260 },
  { name: 'bird-call', freq: 920, waveform: 'sine', filter: 2200 },
  { name: 'leaf-rustle', freq: 240, waveform: 'triangle', filter: 700 },
  { name: 'waterfall', freq: 110, waveform: 'sine', filter: 480 },
  { name: 'monkey-chatter', freq: 520, waveform: 'square', filter: 1600 },
];

const DIFFICULTIES = {
  easy: { size: 4, cards: 8, label: '4×4 Bush Trail' },
  medium: { size: 5, cards: 10, label: '5×5 Canopy Camp' },
  hard: { size: 6, cards: 12, label: '6×6 Deep Jungle' },
};

const MIST_PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.2) % 100}%`,
  delay: `${(i * 0.5) % 8}s`,
  duration: `${6 + (i % 5) * 1.5}s`,
}));

const VINES = [
  { left: '6%', height: '32vh', delay: '0s' },
  { left: '22%', height: '28vh', delay: '0.7s' },
  { left: '48%', height: '36vh', delay: '1.2s' },
  { left: '70%', height: '30vh', delay: '0.4s' },
  { left: '90%', height: '26vh', delay: '1.5s' },
];

const TREES = [
  { left: '5%', height: '55vh' },
  { left: '25%', height: '62vh' },
  { left: '55%', height: '58vh' },
  { left: '80%', height: '65vh' },
];

export default function SafariMemory() {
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

  const [trailCredits, setTrailCredits] = useState(3);
  const [trekStreak, setTrekStreak] = useState(5);
  const [wildSync, setWildSync] = useState(44);
  const [showSafariWin, setShowSafariWin] = useState(false);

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
    localStorage.setItem('gs-preferred-skin', 'safari');
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playSafariChirp = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    o.type = 'sine';
    o.frequency.setValueAtTime(1100 + Math.random() * 300, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);

    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 2;

    g.gain.setValueAtTime(0.04, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    o.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.12);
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

    filter.type = layerConfig.name === 'bird-call' || layerConfig.name === 'monkey-chatter' ? 'bandpass' : 'lowpass';
    filter.frequency.value = layerConfig.filter;
    filter.Q.value = layerConfig.name === 'bird-call' ? 3 : 1.8;

    gain.gain.value = 0;
    const now = ctx.currentTime;
    const targetGain = 0.05 + audioLayers.length * 0.016;
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.5);
    gain.gain.linearRampToValueAtTime(targetGain * 0.72, now + 3.2);

    if (layerConfig.name === 'lion-roar' || layerConfig.name === 'tiger-growl') {
      oscillator.frequency.setValueAtTime(layerConfig.freq, now);
      oscillator.frequency.exponentialRampToValueAtTime(layerConfig.freq * 1.3, now + 0.6);
      oscillator.frequency.exponentialRampToValueAtTime(layerConfig.freq * 0.85, now + 2.2);
    } else if (layerConfig.name === 'waterfall') {
      oscillator.frequency.setValueAtTime(90, now);
      oscillator.frequency.linearRampToValueAtTime(140, now + 2);
      oscillator.frequency.linearRampToValueAtTime(100, now + 4);
    } else if (layerConfig.name === 'monkey-chatter') {
      oscillator.frequency.setValueAtTime(480, now);
      oscillator.frequency.setValueAtTime(620, now + 0.12);
      oscillator.frequency.setValueAtTime(500, now + 0.24);
      oscillator.frequency.setValueAtTime(680, now + 0.36);
    } else if (layerConfig.name === 'bird-call') {
      oscillator.frequency.setValueAtTime(800, now);
      oscillator.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
      oscillator.frequency.exponentialRampToValueAtTime(700, now + 0.6);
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
      setTimeout(() => fadeLayer(newLayer.id), 1100);
    }
  }, [audioLayers.length, isMuted, getAudioContext]);

  const fadeLayer = useCallback((layerId: number) => {
    setAudioLayers((prev) => {
      const layer = prev.find((l) => l.id === layerId);
      if (!layer) return prev;

      const ctx = getAudioContext();
      const now = ctx.currentTime;
      try {
        layer.gain.gain.linearRampToValueAtTime(0.001, now + 1);
        setTimeout(() => {
          try { layer.oscillator.stop(); } catch { /* noop */ }
        }, 1100);
      } catch { /* noop */ }

      return prev.filter((l) => l.id !== layerId);
    });
  }, [getAudioContext]);

  const clearAllLayers = useCallback(() => {
    audioLayers.forEach((layer) => {
      try {
        const ctx = getAudioContext();
        layer.gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.7);
        setTimeout(() => {
          try { layer.oscillator.stop(); } catch { /* noop */ }
        }, 800);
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
    playSafariChirp();
    toast.success(`Entering ${config.label}`, {
      description: 'Match wild animals. Every miss layers jungle sounds into the safari.',
    });
  }, [generateCards, clearAllLayers, playSafariChirp]);

  const handleWin = useCallback((finalMoves: number) => {
    const baseScore = 1200 - finalMoves * 25;
    const bonus = Math.max(0, 600 - moves * 8);
    const totalScore = Math.max(420, baseScore + bonus + streak * 40);

    setScore(totalScore);
    setGameState('won');
    setShowSafariWin(true);

    setTimeout(() => {
      setShowSafariWin(false);
      setWildSync((p) => Math.min(100, p + 18));
      const reward = Math.floor(totalScore / 4) + (trailCredits > 0 ? 120 : 80);
      setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
      toast.success(`WILD SYNC COMPLETE! +${reward} $BONGA`, {
        description: `Cleared in ${finalMoves} moves. The jungle remembers you.`,
        duration: 6000,
      });
      clearAllLayers();
    }, 2800);
  }, [moves, streak, trailCredits, clearAllLayers]);

  const flipCard = useCallback((cardId: number) => {
    if (isProcessing || flippedCards.length === 2) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    playSafariChirp();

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
  }, [flippedCards, cards, moves, matches, audioLayers, startNewLayer, fadeLayer, isProcessing, handleWin, playSafariChirp]);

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

  const claimTrailCredit = useCallback(() => {
    if (trailCredits <= 0) {
      toast.error('Trail credits exhausted for today');
      return;
    }
    const reward = 65 + Math.floor(trekStreak / 2) * 8;
    setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
    setTrailCredits((d) => d - 1);
    setTrekStreak((s) => s + 1);
    setWildSync((p) => Math.min(100, p + 6));
    toast.success(`Trail synced! +${reward} $BONGA`);
  }, [trailCredits, trekStreak]);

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
    <div className="safari-bg min-h-screen text-white selection:bg-emerald-500/30 relative">
      <div className="safari-mist" aria-hidden="true" />
      <div className="safari-canopy" aria-hidden="true" />
      {TREES.map((t, i) => (
        <div key={i} className="safari-tree" style={{ left: t.left, height: t.height }} aria-hidden="true" />
      ))}
      <div className="safari-waterfall" aria-hidden="true" />
      {VINES.map((v, i) => (
        <div
          key={i}
          className="safari-vine"
          style={{ left: v.left, height: v.height, animationDelay: v.delay }}
          aria-hidden="true"
        />
      ))}
      <div className="safari-mist-particles" aria-hidden="true">
        {MIST_PARTICLES.map((p) => (
          <div
            key={p.id}
            className="safari-mist-particle"
            style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }}
          />
        ))}
      </div>

      <header className="border-b border-emerald-600/30 bg-[#0f2918]/80 backdrop-blur-xl sticky top-0 z-50 relative">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl relative">
                <span className="absolute -top-1 -right-2 text-lg">🤖</span>
                🧢
              </div>
              <div>
                <div className="font-semibold tracking-[-1.5px] text-3xl safari-title-text">GrokSight Memory</div>
                <div className="text-[10px] text-emerald-300 font-mono -mt-1 tracking-[0.2em]">JUNGLE SAFARI</div>
              </div>
            </div>
            <div className="hidden sm:block text-xs text-white/40 font-mono pl-3 border-l border-emerald-600/25">
              groksight.com
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-600/10 border border-emerald-500/30 text-xs">
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
              {walletState.connected ? 'PHANTOM LINKED' : 'GUEST MODE'}
            </div>

            <WalletMultiButton className="wallet-btn !bg-emerald-600/10 hover:!bg-emerald-600/20 !text-sm !px-5 !py-2 rounded-full border border-emerald-500/30" />

            {walletState.connected && (
              <div className="text-right text-xs leading-tight">
                <div className="font-mono text-amber-300">{walletState.address}</div>
                <div className="text-white/60">{walletState.bongaBalance.toLocaleString()} $BONGA</div>
              </div>
            )}

            <Link href="/" className="hidden md:inline-flex px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:bg-white/10 transition">
              All Skins
            </Link>

            <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-full hover:bg-emerald-600/20 transition" title={isMuted ? 'Unmute jungle layers' : 'Mute audio layers'}>
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1080px] mx-auto px-6 pt-8 pb-24 relative z-10">
        {gameState === 'title' && (
          <div className="text-center pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-600/15 border border-emerald-500/30 text-emerald-200 text-xs tracking-[3px] mb-4">
              WILD JUNGLE · WATERFALLS · VINES
            </div>

            <div className="flex justify-center mb-6">
              <div className="relative inline-flex items-center justify-center w-28 h-28 rounded-full bg-gradient-to-br from-emerald-600/35 to-amber-800/35 border-2 border-emerald-400/40 shadow-[0_0_40px_rgba(34,197,94,0.2)]">
                <span className="text-5xl">🧢</span>
                <span className="absolute -top-2 -right-1 text-3xl">🤖</span>
                <span className="absolute -bottom-1 -left-1 text-2xl">🔭</span>
              </div>
            </div>

            <h1 className="text-6xl md:text-[88px] font-semibold tracking-[-4px] leading-none mb-2">
              <span className="safari-title-text">GrokSight</span>
              <br />
              <span className="text-white">Memory</span>
            </h1>
            <p className="text-xl text-emerald-200/90 mb-8 tracking-tight safari-sub-glow">Explore the Wild with Grok Safari</p>

            <p className="text-lg text-white/70 max-w-md mx-auto mb-10">
              Match lions, elephants, gorillas, and more across dense jungle wilds. Every mismatch layers
              roars, bird calls, rustling leaves, waterfalls, and monkey chatter.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
              {Object.entries(DIFFICULTIES).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => startGame(key as 'easy' | 'medium' | 'hard')}
                  className="px-10 py-4 rounded-2xl border border-emerald-500/40 bg-emerald-700/15 hover:border-amber-400/60 hover:bg-amber-600/15 hover:shadow-[0_0_24px_rgba(34,197,94,0.2)] transition-all text-lg font-medium"
                >
                  {config.label}
                  <div className="text-xs text-white/40 font-mono mt-0.5">{config.size}×{config.size}</div>
                </button>
              ))}
            </div>

            <div className="mb-14">
              <SkinSwitcher active="safari" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <button type="button" onClick={claimTrailCredit} className="cursor-pointer group p-5 border border-emerald-600/25 hover:border-amber-400/50 rounded-2xl bg-[#0f2918]/55 transition-all text-left">
                <div className="text-amber-300 text-xs tracking-widest">TRAIL CREDITS</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{trailCredits}<span className="text-lg align-super text-white/40">/3</span></div>
                <div className="text-sm mt-1.5 text-white/60 group-hover:text-white">Sync wild →</div>
              </button>
              <div className="p-5 border border-emerald-600/25 rounded-2xl bg-[#0f2918]/55">
                <div className="text-emerald-300 text-xs tracking-widest">TREK STREAK</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{trekStreak} <span className="text-lg align-super">days</span></div>
                <div className="text-sm mt-1.5 text-white/60">+8 $BONGA per day</div>
              </div>
              <div className="p-5 border border-emerald-600/25 rounded-2xl bg-[#0f2918]/55">
                <div className="text-lime-300 text-xs tracking-widest">WILD SYNC</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <div className="text-4xl font-semibold tabular-nums">{wildSync}</div>
                  <div className="text-xl text-white/60">/100</div>
                </div>
                <div className="h-1.5 bg-white/10 rounded mt-3 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-amber-500 to-lime-400 rounded" style={{ width: `${wildSync}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {gameState !== 'title' && (
          <>
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="text-xs tracking-[2px] text-emerald-300 mb-1">SAFARI RUN</div>
                <div className="text-4xl font-semibold tracking-tight safari-sub-glow">GrokSight Memory</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm text-white/50">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-amber-400">{score}</div>
              </div>
            </div>

            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="relative mx-auto max-w-[720px]">
              <div
                className="grid gap-3 p-5 bg-[#0f2918]/60 border border-emerald-600/30 rounded-3xl shadow-[0_0_40px_rgba(34,197,94,0.1),inset_0_0_30px_rgba(132,204,22,0.06)]"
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
                        <div className="card-front safari-card-front flex items-center justify-center">
                          <span className="text-4xl text-emerald-300/50" style={{ textShadow: '0 0 12px #22c55e' }}>🌿</span>
                        </div>
                        <div
                          className="card-back safari-card-back safari-glow flex-col gap-1 text-center"
                          style={{ borderColor: theme.color, boxShadow: `0 0 22px ${theme.color}55, inset 0 0 18px ${theme.color}22` }}
                        >
                          <div className="flex items-center justify-center mb-0.5 min-h-[3.5rem]">
                            <SafariCardIcon type={theme.value} />
                          </div>
                          <div className="text-[10px] font-mono tracking-widest" style={{ color: theme.color }}>{theme.label}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between text-xs text-emerald-300/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.cards}</div>
                <div>LAYERS {audioLayers.length} · {progress}% WILD SYNC</div>
              </div>
            </div>

            <div className="flex justify-center gap-3 mt-10 flex-wrap">
              <button onClick={() => { setGameState('title'); clearAllLayers(); }} className="px-8 py-2.5 text-sm rounded-2xl border border-emerald-600/30 hover:bg-emerald-700/15">
                LEAVE CAMP
              </button>
              <button onClick={() => startGame(difficulty)} className="px-8 py-2.5 text-sm rounded-2xl border border-amber-400/30 hover:bg-amber-600/15">
                RESTART {currentConfig.label}
              </button>
              {walletState.connected && score > 60 && (
                <button onClick={claimRewards} disabled={isClaiming} className="px-8 py-2.5 text-sm rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-500 text-[#0f2918] font-medium disabled:opacity-70">
                  {isClaiming ? 'CLAIMING...' : `CLAIM ${Math.floor(score / 3) + 25} $BONGA`}
                </button>
              )}
            </div>
          </>
        )}

        <AnimatePresence>
          {showSafariWin && (
            <div className="rocket-container">
              <div className="relative">
                <motion.div
                  className="safari-win-lion"
                  initial={{ y: 70, x: -20, scale: 0.8 }}
                  animate={{ y: -310, x: 50, scale: 1.1 }}
                  transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="text-[100px]">🦁</span>
                </motion.div>
                <motion.div
                  className="absolute text-5xl"
                  style={{ left: '28%', bottom: -10 }}
                  initial={{ y: 50, opacity: 0.7 }}
                  animate={{ y: -270, opacity: 1 }}
                  transition={{ duration: 2.8, ease: 'easeOut', delay: 0.1 }}
                >
                  <SafariCardIcon type="GROK" className="text-5xl" />
                </motion.div>
                <motion.div
                  className="absolute text-4xl"
                  style={{ right: '18%', bottom: 0 }}
                  initial={{ y: 30, x: 0 }}
                  animate={{ y: -210, x: -35 }}
                  transition={{ duration: 2.4, ease: 'easeOut', delay: 0.2 }}
                >
                  <span className="text-5xl">🦜</span>
                </motion.div>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-5xl text-emerald-400" style={{ textShadow: '0 0 20px #22c55e' }}>✨</div>
                {Array.from({ length: 28 }).map((_, i) => (
                  <div
                    key={i}
                    className="particle"
                    style={{
                      left: `${34 + Math.random() * 32}%`,
                      bottom: -10,
                      animationDelay: `${Math.random() * 900}ms`,
                      background: i % 3 === 0 ? '#22c55e' : i % 3 === 1 ? '#f59e0b' : '#84cc16',
                      borderRadius: i % 2 === 0 ? '50%' : '2px',
                      width: 5 + (i % 5) * 3,
                      height: 5 + (i % 5) * 3,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-center text-[10px] text-emerald-500/40 pb-10 font-mono tracking-widest relative z-10">
        GROKSIGHT.COM — JUNGLE SAFARI — POWERED BY GROK EXPLORER AI
      </div>
    </div>
  );
}