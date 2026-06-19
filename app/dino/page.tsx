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
import { DinoCardIcon, DinoWinTrex } from '@/components/dino/DinoCardIcon';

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
  { value: 'GROK', label: 'Grok Explorer', color: '#f97316' },
  { value: 'TREX', label: 'T-Rex', color: '#ea580c' },
  { value: 'TRICERA', label: 'Triceratops', color: '#84cc16' },
  { value: 'RAPTOR', label: 'Velociraptor', color: '#a3e635' },
  { value: 'STEGO', label: 'Stegosaurus', color: '#65a30d' },
  { value: 'PTERO', label: 'Pterodactyl', color: '#38bdf8' },
  { value: 'BRACHIO', label: 'Brachiosaurus', color: '#4ade80' },
  { value: 'ANKYLO', label: 'Ankylosaurus', color: '#78716c' },
  { value: 'SPINO', label: 'Spinosaurus', color: '#0ea5e9' },
  { value: 'FOSSIL', label: 'Fossil', color: '#d6d3d1' },
  { value: 'FERN', label: 'Jungle Fern', color: '#22c55e' },
  { value: 'VOLCANO', label: 'Volcano', color: '#ef4444' },
];

const SOUND_LAYERS = [
  { name: 'trex-roar', freq: 52, waveform: 'sawtooth', filter: 180 },
  { name: 'raptor-screech', freq: 680, waveform: 'sawtooth', filter: 1400 },
  { name: 'jungle-calls', freq: 145, waveform: 'triangle', filter: 500 },
  { name: 'volcanic-rumble', freq: 38, waveform: 'sawtooth', filter: 120 },
  { name: 'fern-rustle', freq: 280, waveform: 'triangle', filter: 900 },
  { name: 'fossil-echo', freq: 95, waveform: 'sine', filter: 400 },
];

const DIFFICULTIES = {
  easy: { size: 4, cards: 8, label: '4×4 Jungle Trail' },
  medium: { size: 5, cards: 10, label: '5×5 Fern Grove' },
  hard: { size: 6, cards: 12, label: '6×6 Volcano Ridge' },
};

const EMBERS = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  left: `${(i * 3.2) % 100}%`,
  size: 3 + (i % 4) * 2,
  delay: `${(i * 0.4) % 5}s`,
  duration: `${3 + (i % 6) * 0.8}s`,
}));

const FERNS = [
  { left: '3%', height: '22vh', delay: '0s' },
  { left: '14%', height: '28vh', delay: '0.6s' },
  { left: '28%', height: '20vh', delay: '1.1s' },
  { left: '52%', height: '26vh', delay: '0.3s' },
  { left: '72%', height: '24vh', delay: '1.4s' },
  { left: '88%', height: '19vh', delay: '0.8s' },
];

const VOLCANOES = [
  { left: '8%', scale: 0.7 },
  { left: '78%', scale: 1 },
];

export default function DinoMemory() {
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

  const [expeditionCredits, setExpeditionCredits] = useState(3);
  const [huntStreak, setHuntStreak] = useState(5);
  const [eraSync, setEraSync] = useState(36);
  const [showDinoWin, setShowDinoWin] = useState(false);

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
    localStorage.setItem('gs-preferred-skin', 'dino');
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playDinoChirp = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    o.type = 'triangle';
    o.frequency.setValueAtTime(420 + Math.random() * 120, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.1);

    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 2;

    g.gain.setValueAtTime(0.045, ctx.currentTime);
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
    oscillator.frequency.value = layerConfig.freq + Math.random() * 25 - 12;

    filter.type = layerConfig.name === 'raptor-screech' ? 'bandpass' : 'lowpass';
    filter.frequency.value = layerConfig.filter;
    filter.Q.value = layerConfig.name === 'raptor-screech' ? 3 : 1.5;

    gain.gain.value = 0;
    const now = ctx.currentTime;
    const targetGain = 0.055 + audioLayers.length * 0.018;
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.45);
    gain.gain.linearRampToValueAtTime(targetGain * 0.75, now + 3);

    if (layerConfig.name === 'trex-roar') {
      oscillator.frequency.setValueAtTime(48, now);
      oscillator.frequency.exponentialRampToValueAtTime(72, now + 0.8);
      oscillator.frequency.exponentialRampToValueAtTime(40, now + 2.5);
    } else if (layerConfig.name === 'volcanic-rumble') {
      oscillator.frequency.setValueAtTime(35, now);
      oscillator.frequency.linearRampToValueAtTime(55, now + 1.5);
      oscillator.frequency.linearRampToValueAtTime(32, now + 4);
    } else if (layerConfig.name === 'raptor-screech') {
      oscillator.frequency.setValueAtTime(620, now);
      oscillator.frequency.exponentialRampToValueAtTime(920, now + 0.15);
      oscillator.frequency.exponentialRampToValueAtTime(480, now + 0.5);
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
    playDinoChirp();
    toast.success(`Entering ${config.label}`, {
      description: 'Match prehistoric icons. Every miss adds roars and jungle chaos.',
    });
  }, [generateCards, clearAllLayers, playDinoChirp]);

  const handleWin = useCallback((finalMoves: number) => {
    const baseScore = 1200 - finalMoves * 25;
    const bonus = Math.max(0, 600 - moves * 8);
    const totalScore = Math.max(420, baseScore + bonus + streak * 40);

    setScore(totalScore);
    setGameState('won');
    setShowDinoWin(true);

    setTimeout(() => {
      setShowDinoWin(false);
      setEraSync((p) => Math.min(100, p + 18));
      const reward = Math.floor(totalScore / 4) + (expeditionCredits > 0 ? 120 : 80);
      setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
      toast.success(`ERA SYNC COMPLETE! +${reward} $BONGA`, {
        description: `Cleared in ${finalMoves} moves. The Mesozoic remembers you.`,
        duration: 6000,
      });
      clearAllLayers();
    }, 2800);
  }, [moves, streak, expeditionCredits, clearAllLayers]);

  const flipCard = useCallback((cardId: number) => {
    if (isProcessing || flippedCards.length === 2) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    playDinoChirp();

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
  }, [flippedCards, cards, moves, matches, audioLayers, startNewLayer, fadeLayer, isProcessing, handleWin, playDinoChirp]);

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

  const claimExpeditionCredit = useCallback(() => {
    if (expeditionCredits <= 0) {
      toast.error('Expedition credits exhausted for today');
      return;
    }
    const reward = 65 + Math.floor(huntStreak / 2) * 8;
    setWalletState((prev) => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));
    setExpeditionCredits((d) => d - 1);
    setHuntStreak((s) => s + 1);
    setEraSync((p) => Math.min(100, p + 6));
    toast.success(`Expedition synced! +${reward} $BONGA`);
  }, [expeditionCredits, huntStreak]);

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
    <div className="dino-bg min-h-screen text-white selection:bg-orange-500/30 relative">
      <div className="dino-mist" aria-hidden="true" />
      <div className="dino-jungle-floor" aria-hidden="true" />
      {VOLCANOES.map((v, i) => (
        <div
          key={i}
          className="dino-volcano"
          style={{ left: v.left, transform: `scale(${v.scale})` }}
          aria-hidden="true"
        />
      ))}
      {FERNS.map((f, i) => (
        <div
          key={i}
          className="dino-fern"
          style={{ left: f.left, height: f.height, animationDelay: f.delay }}
          aria-hidden="true"
        />
      ))}
      <div className="dino-embers" aria-hidden="true">
        {EMBERS.map((ember) => (
          <div
            key={ember.id}
            className="dino-ember"
            style={{
              left: ember.left,
              width: ember.size,
              height: ember.size,
              animationDelay: ember.delay,
              animationDuration: ember.duration,
            }}
          />
        ))}
      </div>

      <header className="border-b border-lime-600/30 bg-[#1a2e14]/75 backdrop-blur-xl sticky top-0 z-50 relative">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl relative">
                <span className="absolute -top-1 -right-2 text-lg">🤖</span>
                🧭
              </div>
              <div>
                <div className="font-semibold tracking-[-1.5px] text-3xl dino-title-text">GrokSight Memory</div>
                <div className="text-[10px] text-lime-300 font-mono -mt-1 tracking-[0.2em]">DINO PREHISTORIC</div>
              </div>
            </div>
            <div className="hidden sm:block text-xs text-white/40 font-mono pl-3 border-l border-lime-600/25">
              groksight.com
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs">
              <div className="w-2 h-2 bg-lime-400 rounded-full animate-pulse" />
              {walletState.connected ? 'PHANTOM LINKED' : 'GUEST MODE'}
            </div>

            <WalletMultiButton className="wallet-btn !bg-lime-600/10 hover:!bg-lime-600/20 !text-sm !px-5 !py-2 rounded-full border border-lime-500/30" />

            {walletState.connected && (
              <div className="text-right text-xs leading-tight">
                <div className="font-mono text-orange-300">{walletState.address}</div>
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
            <Link href="/safari" onClick={() => localStorage.setItem('gs-preferred-skin', 'safari')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600/10 border border-emerald-500/30 text-xs text-emerald-200 hover:bg-emerald-600/20 transition">
              🦁 Safari
            </Link>
            <Link href="/" className="hidden md:inline-flex px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:bg-white/10 transition">
              All Skins
            </Link>

            <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-full hover:bg-lime-600/20 transition" title={isMuted ? 'Unmute jungle layers' : 'Mute audio layers'}>
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1080px] mx-auto px-6 pt-8 pb-24 relative z-10">
        {gameState === 'title' && (
          <div className="text-center pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-lime-600/15 border border-lime-500/30 text-lime-200 text-xs tracking-[3px] mb-4">
              MESOZOIC ERA · JUNGLE · VOLCANOES
            </div>

            <div className="flex justify-center mb-6">
              <div className="relative inline-flex items-center justify-center w-28 h-28 rounded-full bg-gradient-to-br from-lime-600/35 to-amber-800/40 border-2 border-lime-400/40 shadow-[0_0_40px_rgba(249,115,22,0.2)]">
                <span className="text-5xl">🧭</span>
                <span className="absolute -top-2 -right-1 text-3xl">🤖</span>
                <span className="absolute -bottom-1 text-xl animate-pulse">🦖</span>
              </div>
            </div>

            <h1 className="text-6xl md:text-[88px] font-semibold tracking-[-4px] leading-none mb-2">
              <span className="dino-title-text">GrokSight</span>
              <br />
              <span className="text-white">Memory</span>
            </h1>
            <p className="text-xl text-lime-200/90 mb-8 tracking-tight dino-sub-glow">Time-Travel with Grok Explorer</p>

            <p className="text-lg text-white/70 max-w-md mx-auto mb-10">
              Match dinosaurs and jungle relics across lush prehistoric wilds. Every mismatch layers
              T-Rex roars, raptor screeches, jungle calls, and volcanic rumbles.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
              {Object.entries(DIFFICULTIES).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => startGame(key as 'easy' | 'medium' | 'hard')}
                  className="px-10 py-4 rounded-2xl border border-lime-500/40 bg-lime-700/15 hover:border-orange-400/60 hover:bg-orange-600/15 hover:shadow-[0_0_24px_rgba(249,115,22,0.2)] transition-all text-lg font-medium"
                >
                  {config.label}
                  <div className="text-xs text-white/40 font-mono mt-0.5">{config.size}×{config.size}</div>
                </button>
              ))}
            </div>

            <div className="mb-14">
              <SkinSwitcher active="dino" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <button type="button" onClick={claimExpeditionCredit} className="cursor-pointer group p-5 border border-lime-600/25 hover:border-orange-400/50 rounded-2xl bg-[#1a2e14]/55 transition-all text-left">
                <div className="text-orange-300 text-xs tracking-widest">EXPEDITION CREDITS</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{expeditionCredits}<span className="text-lg align-super text-white/40">/3</span></div>
                <div className="text-sm mt-1.5 text-white/60 group-hover:text-white">Sync era →</div>
              </button>
              <div className="p-5 border border-lime-600/25 rounded-2xl bg-[#1a2e14]/55">
                <div className="text-lime-300 text-xs tracking-widest">HUNT STREAK</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{huntStreak} <span className="text-lg align-super">days</span></div>
                <div className="text-sm mt-1.5 text-white/60">+8 $BONGA per day</div>
              </div>
              <div className="p-5 border border-lime-600/25 rounded-2xl bg-[#1a2e14]/55">
                <div className="text-amber-300 text-xs tracking-widest">ERA SYNC</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <div className="text-4xl font-semibold tabular-nums">{eraSync}</div>
                  <div className="text-xl text-white/60">/100</div>
                </div>
                <div className="h-1.5 bg-white/10 rounded mt-3 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-lime-500 via-orange-500 to-amber-400 rounded" style={{ width: `${eraSync}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {gameState !== 'title' && (
          <>
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="text-xs tracking-[2px] text-lime-300 mb-1">PREHISTORIC RUN</div>
                <div className="text-4xl font-semibold tracking-tight dino-sub-glow">GrokSight Memory</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm text-white/50">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-orange-400">{score}</div>
              </div>
            </div>

            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="relative mx-auto max-w-[720px]">
              <div
                className="grid gap-3 p-5 bg-[#1a2e14]/60 border border-lime-600/30 rounded-3xl shadow-[0_0_40px_rgba(249,115,22,0.1),inset_0_0_30px_rgba(132,204,22,0.06)]"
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
                        <div className="card-front dino-card-front flex items-center justify-center">
                          <span className="text-4xl text-lime-300/50" style={{ textShadow: '0 0 12px #84cc16' }}>🦴</span>
                        </div>
                        <div
                          className="card-back dino-card-back dino-glow flex-col gap-1 text-center"
                          style={{ borderColor: theme.color, boxShadow: `0 0 22px ${theme.color}55, inset 0 0 18px ${theme.color}22` }}
                        >
                          <div className="flex items-center justify-center mb-0.5 min-h-[3.5rem]">
                            <DinoCardIcon type={theme.value} color={theme.color} />
                          </div>
                          <div className="text-[10px] font-mono tracking-widest" style={{ color: theme.color }}>{theme.label}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between text-xs text-lime-300/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.cards}</div>
                <div>LAYERS {audioLayers.length} · {progress}% ERA SYNC</div>
              </div>
            </div>

            <div className="flex justify-center gap-3 mt-10 flex-wrap">
              <button onClick={() => { setGameState('title'); clearAllLayers(); }} className="px-8 py-2.5 text-sm rounded-2xl border border-lime-600/30 hover:bg-lime-700/15">
                EXIT CAMP
              </button>
              <button onClick={() => startGame(difficulty)} className="px-8 py-2.5 text-sm rounded-2xl border border-orange-400/30 hover:bg-orange-600/15">
                RESTART {currentConfig.label}
              </button>
              {walletState.connected && score > 60 && (
                <button onClick={claimRewards} disabled={isClaiming} className="px-8 py-2.5 text-sm rounded-2xl bg-gradient-to-r from-lime-500 to-orange-500 text-[#1a2e14] font-medium disabled:opacity-70">
                  {isClaiming ? 'CLAIMING...' : `CLAIM ${Math.floor(score / 3) + 25} $BONGA`}
                </button>
              )}
            </div>
          </>
        )}

        <AnimatePresence>
          {showDinoWin && (
            <div className="rocket-container">
              <div className="relative">
                <motion.div
                  className="dino-win-trex"
                  initial={{ y: 80, x: -30, scale: 0.75 }}
                  animate={{ y: -300, x: 60, scale: 1.1 }}
                  transition={{ duration: 2.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <DinoWinTrex className="w-28 h-28" />
                </motion.div>
                <motion.div
                  className="absolute text-5xl dino-win-trex"
                  style={{ left: '25%', bottom: -10 }}
                  initial={{ y: 50, opacity: 0.7 }}
                  animate={{ y: -260, opacity: 1 }}
                  transition={{ duration: 2.7, ease: 'easeOut', delay: 0.1 }}
                >
                  🤖
                </motion.div>
                <motion.div
                  className="absolute"
                  style={{ right: '20%', bottom: 0 }}
                  initial={{ y: 30, x: 0 }}
                  animate={{ y: -200, x: -40 }}
                  transition={{ duration: 2.4, ease: 'easeOut', delay: 0.2 }}
                >
                  <DinoCardIcon type="PTERO" color="#38bdf8" className="w-16 h-16" />
                </motion.div>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-5xl text-orange-400" style={{ textShadow: '0 0 20px #f97316' }}>🔥</div>
                {Array.from({ length: 30 }).map((_, i) => (
                  <div
                    key={i}
                    className="particle"
                    style={{
                      left: `${32 + Math.random() * 36}%`,
                      bottom: -10,
                      animationDelay: `${Math.random() * 900}ms`,
                      background: i % 3 === 0 ? '#f97316' : i % 3 === 1 ? '#84cc16' : '#fde047',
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

      <div className="text-center text-[10px] text-lime-500/40 pb-10 font-mono tracking-widest relative z-10">
        GROKSIGHT.COM — DINO PREHISTORIC — POWERED BY GROK EXPLORER
      </div>
    </div>
  );
}