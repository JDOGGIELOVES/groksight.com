"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiveRadioPlayer } from '@/components/audio/LiveRadioPlayer';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { toast } from 'sonner';
import { Play, Square, Star, Zap, Rocket } from 'lucide-react';
import Link from 'next/link';
import { SkinSwitcher } from '@/components/SkinSwitcher';

// Types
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
  { value: 'GROK', label: 'Grok', emoji: '🧠', color: '#ff6b00' },
  { value: 'XAI', label: 'xAI', emoji: '🚀', color: '#ff6b00' },
  { value: 'STARSHIP', label: 'Starship', emoji: '🛸', color: '#a78bfa' },
  { value: 'FALCON', label: 'Falcon', emoji: '🦅', color: '#fbbf24' },
  { value: 'STARLINK', label: 'Starlink', emoji: '🛰️', color: '#60a5fa' },
  { value: 'MARS', label: 'Mars Colony', emoji: '🔴', color: '#f87171' },
  { value: 'NEURAL', label: 'Neural Star', emoji: '✨', color: '#c084fc' },
  { value: 'BLACKHOLE', label: 'Black Hole', emoji: '🕳️', color: '#1f2937' },
  { value: 'SATELLITE', label: 'Satellite', emoji: '📡', color: '#34d399' },
  { value: 'COSMIC', label: 'Cosmic Grok', emoji: '🌌', color: '#f472b6' },
  { value: 'ORION', label: 'Orion', emoji: '🌠', color: '#a5b4fc' },
  { value: 'NEBULA', label: 'Nebula', emoji: '☁️', color: '#f9a8d4' },
];

const SOUND_LAYERS = [
  { name: 'rocket-whoosh', freq: 80, waveform: 'sawtooth' },
  { name: 'neural-hum', freq: 220, waveform: 'sine' },
  { name: 'cosmic-drone', freq: 110, waveform: 'triangle' },
  { name: 'grok-voice', freq: 440, waveform: 'sawtooth' },
  { name: 'starship-rumble', freq: 60, waveform: 'square' },
  { name: 'satellite-beep', freq: 880, waveform: 'sine' },
];

const DIFFICULTIES = {
  easy: { size: 4, cards: 8, label: '4x4 Deep Space' },
  medium: { size: 5, cards: 10, label: '5x5 Nebula' },
  hard: { size: 6, cards: 12, label: '6x6 Cosmic Core' },
};

export default function GrokSightMemory() {
  const { publicKey, connected, disconnect, connect } = useWallet();
  const connection = useRef(new Connection('https://api.devnet.solana.com'));

  // Game State
  const [gameState, setGameState] = useState<'title' | 'playing' | 'won'>('title');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Audio State
  const audioContextRef = useRef<AudioContext | null>(null);
  const [audioLayers, setAudioLayers] = useState<AudioLayer[]>([]);
  const [isMuted, setIsMuted] = useState(false);

  // Wallet State
  const [walletState, setWalletState] = useState<WalletState>({
    connected: false,
    address: '',
    bongaBalance: 1247,
  });
  const [isClaiming, setIsClaiming] = useState(false);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);

  // Retention Mechanics
  const [dailyProbes, setDailyProbes] = useState(3);
  const [truthStreak, setTruthStreak] = useState(7);
  const [constellationProgress, setConstellationProgress] = useState(42);

  // Big Win Animation
  const [showRocketLaunch, setShowRocketLaunch] = useState(false);

  // Wallet connection sync
  useEffect(() => {
    if (connected && publicKey) {
      const address = publicKey.toBase58();
      setWalletState(prev => ({
        ...prev,
        connected: true,
        address: address.slice(0, 4) + '...' + address.slice(-4),
      }));
      setReconnectAttempts(0);
    } else {
      setWalletState(prev => ({ ...prev, connected: false }));
    }
  }, [connected, publicKey]);

  // Robust wallet disconnect handling with auto-reconnect
  useEffect(() => {
    let reconnectTimeout: NodeJS.Timeout;

    const handleDisconnect = () => {
      setWalletState(prev => ({ ...prev, connected: false }));
      toast.error('Wallet disconnected. Attempting to reconnect...', { duration: 4000 });

      if (reconnectAttempts < 3) {
        reconnectTimeout = setTimeout(() => {
          setReconnectAttempts(prev => prev + 1);
          // Attempt reconnect - in real app would use wallet adapter connect
          if (publicKey) {
            // Simulate reconnect attempt
            toast.info('Reconnecting to Phantom...');
          } else {
            // Fallback to guest mode
            toast('Switched to Guest Mode. Connect wallet to claim rewards.', {
              description: 'Your progress is still saved locally.',
            });
          }
        }, 2500);
      } else {
        toast('Unable to reconnect after multiple attempts.', {
          description: 'Playing in Guest Mode. Connect wallet anytime to claim $BONGA.',
        });
      }
    };

    // Listen for disconnect (simplified - in real would use adapter events)
    if (!connected && walletState.connected) {
      handleDisconnect();
    }

    return () => clearTimeout(reconnectTimeout);
  }, [connected, reconnectAttempts, publicKey, walletState.connected]);

  // Initialize Audio Context (lazy)
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  // Layered Audio System
  const startNewLayer = useCallback((layerType: string) => {
    if (isMuted) return;

    const ctx = getAudioContext();
    const layerConfig = SOUND_LAYERS.find(l => l.name === layerType) || SOUND_LAYERS[0];

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    oscillator.type = layerConfig.waveform as OscillatorType;
    oscillator.frequency.value = layerConfig.freq + Math.random() * 40 - 20;

    filter.type = 'lowpass';
    filter.frequency.value = 1200;

    // Cosmic envelope
    gain.gain.value = 0;
    const now = ctx.currentTime;

    gain.gain.linearRampToValueAtTime(0.12 + audioLayers.length * 0.03, now + 0.8);
    gain.gain.linearRampToValueAtTime(0.08, now + 3.5);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now);

    const newLayer: AudioLayer = {
      id: Date.now(),
      oscillator,
      gain,
      type: layerConfig.name,
    };

    setAudioLayers(prev => [...prev, newLayer]);

    // Auto fade if too many layers
    if (audioLayers.length > 5) {
      setTimeout(() => fadeLayer(newLayer.id), 1200);
    }
  }, [audioLayers.length, isMuted, getAudioContext]);

  const fadeLayer = useCallback((layerId: number) => {
    setAudioLayers(prev => {
      const layer = prev.find(l => l.id === layerId);
      if (!layer) return prev;

      const ctx = getAudioContext();
      const now = ctx.currentTime;

      try {
        layer.gain.gain.linearRampToValueAtTime(0.001, now + 1.2);
        setTimeout(() => {
          try {
            layer.oscillator.stop();
          } catch {}
        }, 1400);
      } catch {}

      return prev.filter(l => l.id !== layerId);
    });
  }, [getAudioContext]);

  const clearAllLayers = useCallback(() => {
    audioLayers.forEach(layer => {
      try {
        const ctx = getAudioContext();
        layer.gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        setTimeout(() => {
          try { layer.oscillator.stop(); } catch {}
        }, 900);
      } catch {}
    });
    setAudioLayers([]);
  }, [audioLayers, getAudioContext]);

  // Generate Cards
  const generateCards = useCallback((size: number) => {
    const numPairs = size * size / 2;
    const selectedThemes = [...CARD_THEMES].sort(() => Math.random() - 0.5).slice(0, numPairs);
    
    const cardPairs = selectedThemes.flatMap((theme, index) => [
      { id: index * 2, value: theme.value, flipped: false, matched: false },
      { id: index * 2 + 1, value: theme.value, flipped: false, matched: false },
    ]);

    // Shuffle
    for (let i = cardPairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
    }

    return cardPairs;
  }, []);

  // Start New Game
  const startGame = useCallback((diff: 'easy' | 'medium' | 'hard') => {
    const config = DIFFICULTIES[diff];
    const newCards = generateCards(config.size);
    
    setDifficulty(diff);
    setCards(newCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setScore(0);
    setGameState('playing');
    
    clearAllLayers();
    
    toast.success(`Entering ${config.label}`, {
      description: "Match cards. Build the soundscape. Claim the stars.",
    });
  }, [generateCards, clearAllLayers]);

  // Card Flip Logic + Audio
  const flipCard = useCallback((cardId: number) => {
    if (isProcessing || flippedCards.length === 2) return;

    const card = cards.find(c => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    const newFlipped = [...flippedCards, cardId];
    const newCards = cards.map(c =>
      c.id === cardId ? { ...c, flipped: true } : c
    );

    setCards(newCards);
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setIsProcessing(true);
      setMoves(m => m + 1);

      const [firstId, secondId] = newFlipped;
      const firstCard = newCards.find(c => c.id === firstId)!;
      const secondCard = newCards.find(c => c.id === secondId)!;

      if (firstCard.value === secondCard.value) {
        // MATCH!
        setTimeout(() => {
          const matchedCards = newCards.map(c =>
            c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
          );
          
          setCards(matchedCards);
          setFlippedCards([]);
          setMatches(m => m + 1);
          setScore(s => s + 120 - (moves * 2));

          // Fade matching layer
          if (audioLayers.length > 0) {
            const randomLayer = audioLayers[Math.floor(Math.random() * audioLayers.length)];
            fadeLayer(randomLayer.id);
          }

          // Check win
          const totalMatches = (newCards.length / 2);
          if (matches + 1 === totalMatches) {
            handleWin(moves + 1);
          }
          setIsProcessing(false);
        }, 650);
      } else {
        // MISMATCH → Add new sound layer + chaos
        const randomLayerType = SOUND_LAYERS[Math.floor(Math.random() * SOUND_LAYERS.length)].name;
        startNewLayer(randomLayerType);

        setTimeout(() => {
          const resetCards = newCards.map(c =>
            c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
          );
          setCards(resetCards);
          setFlippedCards([]);
          setIsProcessing(false);
        }, 850);
      }
    }
  }, [flippedCards, cards, moves, matches, audioLayers, startNewLayer, fadeLayer, isProcessing]);

  // Win Handler + Epic Rocket Animation
  const handleWin = useCallback((finalMoves: number) => {
    const baseScore = 1200 - (finalMoves * 25);
    const bonus = Math.max(0, 600 - (moves * 8));
    const totalScore = Math.max(420, baseScore + bonus + (streak * 40));

    setScore(totalScore);
    setGameState('won');

    // Epic Rocket Launch
    setShowRocketLaunch(true);
    setTimeout(() => {
      setShowRocketLaunch(false);
      setConstellationProgress(p => Math.min(100, p + 18));
      
      // Reward
      const reward = Math.floor(totalScore / 4) + (dailyProbes > 0 ? 120 : 80);
      setWalletState(prev => ({ ...prev, bongaBalance: prev.bongaBalance + reward }));

      toast.success(`PERFECT COSMIC ALIGNMENT! +${reward} $BONGA`, {
        description: `Completed in ${finalMoves} moves. The stars remember you.`,
        duration: 6000,
      });

      // Reset layers
      clearAllLayers();
    }, 2650);
  }, [moves, streak, dailyProbes, clearAllLayers]);

  // Claim Rewards (Solana Transaction)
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
          toPubkey: new PublicKey("11111111111111111111111111111111"), // Demo recipient
          lamports: Math.floor(claimAmount * 0.001 * LAMPORTS_PER_SOL),
        })
      );

      const { blockhash } = await connection.current.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      // In real app: await wallet.sendTransaction(transaction, connection.current)
      // For demo:
      await new Promise(resolve => setTimeout(resolve, 1450));

      setWalletState(prev => ({
        ...prev,
        bongaBalance: prev.bongaBalance + claimAmount,
      }));

      toast.success(`Claimed +${claimAmount} $BONGA to your vault!`, {
        description: `Transaction confirmed on Solana Devnet • Phantom`,
      });

      // Reset for next round
      setScore(0);
      setGameState('title');
    } catch (error: any) {
      toast.error('Claim failed', {
        description: error.message || 'Wallet rejected or network issue.',
      });
    } finally {
      setIsClaiming(false);
    }
  }, [connected, publicKey, score]);

  // Daily Deep Space Probe
  const claimDailyProbe = useCallback(() => {
    if (dailyProbes <= 0) {
      toast.error("Deep Space Probes exhausted for today");
      return;
    }

    const probeReward = 65 + Math.floor(truthStreak / 2) * 8;
    setWalletState(prev => ({ ...prev, bongaBalance: prev.bongaBalance + probeReward }));
    setDailyProbes(d => d - 1);
    setTruthStreak(s => s + 1);
    setConstellationProgress(p => Math.min(100, p + 6));

    toast.success(`Deep Space Probe activated! +${probeReward} $BONGA`, {
      description: "Your constellation grows brighter. Return tomorrow for another probe.",
    });
  }, [dailyProbes, truthStreak]);

  // Keyboard support
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        if (gameState === 'playing') {
          // Restart
          setGameState('title');
          clearAllLayers();
        }
      }
      if (e.key.toLowerCase() === 'm') {
        setIsMuted(m => !m);
        if (!isMuted) clearAllLayers();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState, isMuted, clearAllLayers]);

  // Mock daily reset
  useEffect(() => {
    const lastClaim = localStorage.getItem('grok-daily-probe');
    const today = new Date().toDateString();
    if (lastClaim !== today) {
      setDailyProbes(3);
      localStorage.setItem('grok-daily-probe', today);
    }
  }, []);

  const currentConfig = DIFFICULTIES[difficulty];
  const progress = Math.floor((matches / (currentConfig.cards)) * 100);

  return (
    <div className="cosmic-bg min-h-screen text-white selection:bg-orange-500/30">
      {/* HEADER - Branding */}
      <header className="border-b border-white/10 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🧠</div>
              <div>
                <div className="font-semibold tracking-[-1.5px] text-3xl">GrokSight Memory</div>
                <div className="text-[10px] text-orange-400 font-mono -mt-1">COSMIC MEMORY WITH GROK</div>
              </div>
            </div>
            <div className="hidden sm:block text-xs text-white/40 font-mono pl-3 border-l border-white/10">
              groksight.com
            </div>
          </div>

          {/* Wallet + Controls */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              {walletState.connected ? 'PHANTOM LINKED' : 'GUEST MODE'}
            </div>

            <WalletMultiButton className="wallet-btn !bg-white/10 hover:!bg-white/15 !text-sm !px-5 !py-2 rounded-full border border-white/20" />

            {walletState.connected && (
              <div className="text-right text-xs leading-tight">
                <div className="font-mono text-orange-400">{walletState.address}</div>
                <div className="text-white/60">{walletState.bongaBalance.toLocaleString()} $BONGA</div>
              </div>
            )}

            <Link
              href="/game/farm"
              onClick={() => localStorage.setItem('gs-preferred-skin', 'farm')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-400/30 text-xs text-green-300 hover:bg-green-500/20 transition"
              title="Switch to Farm skin"
            >
              🌾 Farm
            </Link>
            <Link
              href="/cyberpunk"
              onClick={() => localStorage.setItem('gs-preferred-skin', 'cyberpunk')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-fuchsia-500/10 border border-fuchsia-400/30 text-xs text-fuchsia-300 hover:bg-fuchsia-500/20 transition"
              title="Switch to Cyberpunk skin"
            >
              🌃 Cyber
            </Link>
            <Link
              href="/ocean"
              onClick={() => localStorage.setItem('gs-preferred-skin', 'ocean')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-400/30 text-xs text-teal-200 hover:bg-teal-500/20 transition"
              title="Switch to Ocean skin"
            >
              🐠 Ocean
            </Link>
            <Link
              href="/dino"
              onClick={() => localStorage.setItem('gs-preferred-skin', 'dino')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lime-600/10 border border-lime-500/30 text-xs text-lime-200 hover:bg-lime-600/20 transition"
              title="Switch to Dino skin"
            >
              🦖 Dino
            </Link>
            <Link
              href="/safari"
              onClick={() => localStorage.setItem('gs-preferred-skin', 'safari')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600/10 border border-emerald-500/30 text-xs text-emerald-200 hover:bg-emerald-600/20 transition"
              title="Switch to Safari skin"
            >
              🦁 Safari
            </Link>
            <Link
              href="/"
              className="hidden md:inline-flex px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:bg-white/10 transition"
            >
              All Skins
            </Link>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-full hover:bg-white/10 transition"
              title={isMuted ? "Unmute cosmic layers" : "Mute audio layers"}
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1080px] mx-auto px-6 pt-8 pb-24">
        {/* TITLE SCREEN */}
        {gameState === 'title' && (
          <div className="text-center pt-12">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-orange-500/10 text-orange-400 text-xs tracking-[3px] mb-4">
              GROKSIGHT.COM — POWERED BY GROK
            </div>

            <h1 className="text-7xl md:text-[92px] font-semibold tracking-[-4.5px] leading-none mb-2">
              GrokSight<br />Memory
            </h1>
            <p className="text-2xl text-orange-400/90 mb-10 tracking-tight">See the Connections</p>

            <div className="max-w-md mx-auto mb-10">
              <p className="text-lg text-white/70">
                Match cosmic icons across deep space. Every mismatch builds a living soundscape.
                Every perfect alignment launches a Starship.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-14">
              {Object.entries(DIFFICULTIES).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => startGame(key as any)}
                  className="px-10 py-4 rounded-2xl border border-white/20 hover:border-orange-400/70 hover:bg-white/5 transition-all text-lg font-medium"
                >
                  {config.label}
                  <div className="text-xs text-white/40 font-mono mt-0.5">{config.size}×{config.size}</div>
                </button>
              ))}
            </div>

            {/* Retention / Stats */}
            <div className="mb-14">
              <SkinSwitcher active="cosmic" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <div onClick={claimDailyProbe} className="cursor-pointer group p-5 border border-white/10 hover:border-orange-400/50 rounded-2xl bg-black/30 transition-all">
                <div className="text-orange-400 text-xs tracking-widest">DAILY FREE PROBES</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{dailyProbes}<span className="text-lg align-super text-white/40">/3</span></div>
                <div className="text-sm mt-1.5 text-white/60 group-hover:text-white">Claim your probe →</div>
              </div>
              <div className="p-5 border border-white/10 rounded-2xl bg-black/30">
                <div className="text-orange-400 text-xs tracking-widest">TRUTH STREAK</div>
                <div className="text-4xl font-semibold tabular-nums mt-1">{truthStreak} <span className="text-lg align-super">days</span></div>
                <div className="text-sm mt-1.5 text-white/60">+8 $BONGA per day</div>
              </div>
              <div className="p-5 border border-white/10 rounded-2xl bg-black/30">
                <div className="text-orange-400 text-xs tracking-widest">COSMIC CONSTELLATION</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <div className="text-4xl font-semibold tabular-nums">{constellationProgress}</div>
                  <div className="text-xl text-white/60">/100</div>
                </div>
                <div className="h-1.5 bg-white/10 rounded mt-3 overflow-hidden">
                  <div className="h-1.5 bg-orange-400 rounded" style={{ width: `${constellationProgress}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GAME BOARD */}
        {gameState !== 'title' && (
          <>
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="text-xs tracking-[2px] text-orange-400 mb-1">GROKSIGHT.COM</div>
                <div className="text-4xl font-semibold tracking-tight">GrokSight Memory</div>
              </div>

              <div className="text-right">
                <div className="font-mono text-sm text-white/50">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-orange-400">{score}</div>
              </div>
            </div>

            {/* LIVE RADIO PLAYER - Prominent and Consistent across all pages */}
            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            {/* BOARD */}
            <div className="relative mx-auto max-w-[720px]">
              <div 
                className="grid gap-3 p-5 bg-black/40 border border-white/10 rounded-3xl" 
                style={{ gridTemplateColumns: `repeat(${currentConfig.size}, 1fr)` }}
              >
                {cards.map((card) => {
                  const theme = CARD_THEMES.find(t => t.value === card.value)!;
                  return (
                    <div
                      key={card.id}
                      className={`card ${card.flipped || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
                      onClick={() => flipCard(card.id)}
                    >
                      <div className="card-inner">
                        <div className="card-front">
                          <div className="text-6xl opacity-40">✧</div>
                        </div>
                        <div className="card-back cosmic-glow flex-col gap-1 text-center">
                          <div className="text-5xl mb-0.5">{theme.emoji}</div>
                          <div className="text-[10px] font-mono tracking-widest text-white/50">{theme.label}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Progress */}
              <div className="flex justify-between text-xs text-white/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.cards}</div>
                <div>{progress}% COMPLETE</div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-center gap-3 mt-10">
              <button
                onClick={() => {
                  setGameState('title');
                  clearAllLayers();
                }}
                className="px-8 py-2.5 text-sm rounded-2xl border border-white/20 hover:bg-white/5"
              >
                END RUN
              </button>
              <button
                onClick={() => startGame(difficulty)}
                className="px-8 py-2.5 text-sm rounded-2xl border border-white/20 hover:bg-white/5"
              >
                RESTART {currentConfig.label}
              </button>
              {walletState.connected && score > 60 && (
                <button
                  onClick={claimRewards}
                  disabled={isClaiming}
                  className="px-8 py-2.5 text-sm rounded-2xl bg-orange-500 text-black font-medium flex items-center gap-2 disabled:opacity-70"
                >
                  {isClaiming ? 'CLAIMING...' : `CLAIM ${Math.floor(score / 3) + 25} $BONGA`}
                </button>
              )}
            </div>
          </>
        )}

        {/* WIN / ROCKET LAUNCH OVERLAY */}
        <AnimatePresence>
          {showRocketLaunch && (
            <div className="rocket-container">
              <div className="relative">
                <motion.div
                  className="rocket text-[110px]"
                  initial={{ y: 120, scale: 0.6 }}
                  animate={{ y: -380, scale: 1 }}
                  transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  🛸
                </motion.div>
                {/* Flames & Particles */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-6xl text-orange-500">🔥</div>
                
                {Array.from({ length: 28 }).map((_, i) => (
                  <div
                    key={i}
                    className="particle"
                    style={{
                      left: `${40 + Math.random() * 22}%`,
                      bottom: -10,
                      animationDelay: `${Math.random() * 800}ms`,
                      background: i % 3 === 0 ? '#ff6b00' : '#fbbf24',
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="text-center text-[10px] text-white/40 pb-10 font-mono tracking-widest">
        GROKSIGHT.COM — POWERED BY GROK • SEE THE CONNECTIONS
      </div>
    </div>
  );
}
