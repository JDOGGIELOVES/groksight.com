"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiveRadioPlayer } from '@/components/audio/LiveRadioPlayer';
import { playCardFlipSound } from '@/components/audio/cardFlipSound';
import { toast } from 'sonner';
import { WalletHeader } from '@/components/wallet/WalletHeader';
import { BongaShopModal } from '@/components/gamification/BongaShopModal';
import { GameEndBar } from '@/components/gamification/GameEndBar';
import { WinCelebrationFx } from '@/components/gamification/WinCelebrationFx';
import { Play, Square, Star, Zap, Rocket } from 'lucide-react';
import Link from 'next/link';
import { SkinSwitcher } from '@/components/SkinSwitcher';
import { GridLevelSelector } from '@/components/gamification/GridLevelSelector';
import { GridProgressChip } from '@/components/gamification/GridProgressChip';
import { TitleGamificationHub } from '@/components/gamification/TitleGamificationHub';
import { useGamification } from '@/context/GamificationContext';
import { buildMemoryDeck } from '@/lib/game/memoryDeck';
import { GRID_LEVEL_BY_ID, type GridLevelId } from '@/lib/gamification/gridProgression';
import { FlavorTip } from '@/components/game/FlavorTip';
import { MemoryCard } from '@/components/game/MemoryCard';
import { MemoryTutorial } from '@/components/game/MemoryTutorial';
import { useMemoryGameFlavor } from '@/hooks/useMemoryGameFlavor';
import { useMemoryTutorial } from '@/hooks/useMemoryTutorial';

// Types
interface Card {
  id: number;
  value: string;
  flipped: boolean;
  matched: boolean;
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

const COSMIC_ACCENT = {
  primary: '#ff6b00',
  secondary: '#fb923c',
  border: 'rgba(255, 107, 0, 0.35)',
  glow: 'rgba(255, 107, 0, 0.2)',
};

export default function GrokSightMemory() {
  const { onWin, cardBackClass, canStartGame, isGridUnlocked, getGridProgress } = useGamification();
  const { showStartFlavor, showWinFlavor, onMismatch, resetMismatchCounter } = useMemoryGameFlavor('cosmic');
  const { tutorialOpen, runWithTutorial, completeTutorial } = useMemoryTutorial({ showOnFirstVisit: true });

  // Game State
  const [gameState, setGameState] = useState<'title' | 'playing' | 'won'>('title');
  const [gridLevelId, setGridLevelId] = useState<GridLevelId>('3x3');
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Big Win Animation
  const [showRocketLaunch, setShowRocketLaunch] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  // Generate Cards
  const generateCards = useCallback((levelId: GridLevelId) => {
    const level = GRID_LEVEL_BY_ID[levelId];
    return buildMemoryDeck(CARD_THEMES, level.pairs, (theme, id) => ({
      id,
      value: theme.value,
      flipped: false,
      matched: false,
    }));
  }, []);

  const beginPlaying = useCallback(
    (levelId: GridLevelId) => {
      const newCards = generateCards(levelId);
      setGridLevelId(levelId);
      setCards(newCards);
      setFlippedCards([]);
      setMoves(0);
      setMatches(0);
      setScore(0);
      setGameState('playing');
      resetMismatchCounter();
      showStartFlavor(levelId);
    },
    [generateCards, resetMismatchCounter, showStartFlavor]
  );

  const startGame = useCallback(
    (levelId: GridLevelId) => {
      const rate = canStartGame();
      if (!rate.allowed) {
        toast.info('Take a short break', { description: rate.reason });
        return;
      }
      if (!isGridUnlocked(levelId)) {
        const prog = getGridProgress(levelId);
        toast.info('Grid locked', {
          description: prog
            ? `Win ${prog.level.label} ${prog.required} times to unlock ${prog.nextLevel?.label}.`
            : 'Keep playing to unlock this grid.',
        });
        return;
      }
      runWithTutorial(() => beginPlaying(levelId));
    },
    [beginPlaying, canStartGame, getGridProgress, isGridUnlocked, runWithTutorial]
  );

  // Win Handler + Epic Rocket Animation
  const handleWin = useCallback((finalMoves: number) => {
    const baseScore = 1200 - (finalMoves * 25);
    const bonus = Math.max(0, 600 - (moves * 8));
    const totalScore = Math.max(420, baseScore + bonus + (streak * 40));

    setScore(totalScore);
    setGameState('won');

    setShowRocketLaunch(true);
    setTimeout(() => {
      setShowRocketLaunch(false);
      const level = GRID_LEVEL_BY_ID[gridLevelId];
      const result = onWin({ moves: finalMoves, pairs: level.pairs, gridLevelId, score: totalScore }, 'cosmic');

      showWinFlavor(result, finalMoves);
    }, 2650);
  }, [moves, streak, gridLevelId, onWin, showWinFlavor]);

  // Card Flip Logic
  const flipCard = useCallback((cardId: number) => {
    if (isProcessing || flippedCards.length === 2) return;

    const card = cards.find(c => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    playCardFlipSound();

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

          // Check win
          const totalMatches = (newCards.length / 2);
          if (matches + 1 === totalMatches) {
            handleWin(moves + 1);
          }
          setIsProcessing(false);
        }, 650);
      } else {
        onMismatch();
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
  }, [flippedCards, cards, moves, matches, isProcessing, handleWin, onMismatch]);

  // Keyboard support
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        if (gameState === 'playing') {
          setGameState('title');
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState]);

  const currentConfig = GRID_LEVEL_BY_ID[gridLevelId];
  const progress = Math.floor((matches / currentConfig.pairs) * 100);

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
            <WalletHeader
              accent={{
                chip: '#ff6b00',
                button: '!bg-white/10 hover:!bg-white/15 !border-white/20',
                address: '#fb923c',
              }}
            />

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
                Match cosmic icons across deep space. Find every pair to complete the board
                and launch your Starship victory run.
              </p>
            </div>

            <div className="max-w-md mx-auto mb-6">
              <FlavorTip skin="cosmic" accent="#ff6b00" />
            </div>

            <GridLevelSelector
              accent={COSMIC_ACCENT}
              selectedId={gridLevelId}
              onSelect={setGridLevelId}
              onStart={startGame}
            />

            <div className="mb-8 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            {/* Retention / Stats */}
            <div className="mb-14">
              <SkinSwitcher active="cosmic" />
            </div>

            <TitleGamificationHub accent={COSMIC_ACCENT} skinId="cosmic" />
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
                <GridProgressChip levelId={gridLevelId} accentColor="#fb923c" />
                <div className="font-mono text-sm text-white/50 mt-1">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-orange-400">{score}</div>
              </div>
            </div>

            {/* LIVE RADIO PLAYER - Prominent and Consistent across all pages */}
            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            {/* BOARD */}
            <div className="memory-board-wrap relative">
              <div
                className="memory-board bg-black/40 border border-white/10 rounded-3xl"
                data-cols={currentConfig.cols}
                data-rows={currentConfig.rows}
              >
                {cards.map((card) => {
                  const theme = CARD_THEMES.find((t) => t.value === card.value.split('~')[0])!;
                  return (
                    <MemoryCard
                      key={card.id}
                      flipped={card.flipped || card.matched}
                      matched={card.matched}
                      disabled={isProcessing}
                      onFlip={() => flipCard(card.id)}
                      frontClassName={cardBackClass}
                      backClassName="cosmic-glow memory-theme-card-back"
                      front={
                        <div className="memory-card-icon-wrap">
                          <span className="memory-card-face-mark">✧</span>
                        </div>
                      }
                      back={
                        <>
                          <div className="memory-card-icon-wrap">
                            <span className="memory-card-emoji">{theme.emoji}</span>
                          </div>
                          <div className="memory-card-label text-white/50">{theme.label}</div>
                        </>
                      }
                    />
                  );
                })}
              </div>

              {/* Progress */}
              <div className="flex justify-between text-xs text-white/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.pairs}</div>
                <div>{progress}% COMPLETE</div>
              </div>
            </div>

            <GameEndBar
              score={score}
              accent={COSMIC_ACCENT}
              gridLevelId={gridLevelId}
              gameComplete={gameState === 'won'}
              onNextLevel={(id) => startGame(id)}
              onShopOpen={() => setShopOpen(true)}
              onEnd={() => setGameState('title')}
              onRestart={() => startGame(gridLevelId)}
              restartLabel={`RESTART ${currentConfig.label}`}
              claimClassName="px-8 py-2.5 text-sm rounded-2xl bg-orange-500 text-black font-medium flex items-center gap-2 disabled:opacity-70"
              onClaimSuccess={() => {
                setScore(0);
                setGameState('title');
              }}
            />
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

        <WinCelebrationFx active={showRocketLaunch || gameState === 'won'} />
      </div>

      <BongaShopModal open={shopOpen} onClose={() => setShopOpen(false)} accent={COSMIC_ACCENT} skinId="cosmic" />
      <MemoryTutorial open={tutorialOpen} theme="cosmic" onComplete={completeTutorial} />

      {/* Footer */}
      <div className="text-center text-[10px] text-white/40 pb-10 font-mono tracking-widest">
        GROKSIGHT.COM — POWERED BY GROK • SEE THE CONNECTIONS
      </div>
    </div>
  );
}
