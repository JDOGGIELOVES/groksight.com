"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiveRadioPlayer } from '@/components/audio/LiveRadioPlayer';
import { playCardFlipSound } from '@/components/audio/cardFlipSound';
import { SkinSwitcher } from '@/components/SkinSwitcher';
import { SafariCardIcon } from '@/components/safari/SafariCardIcon';
import { toast } from 'sonner';
import Link from 'next/link';
import { GridLevelSelector } from '@/components/gamification/GridLevelSelector';
import { GridProgressChip } from '@/components/gamification/GridProgressChip';
import { TitleGamificationHub } from '@/components/gamification/TitleGamificationHub';
import { useGamification } from '@/context/GamificationContext';
import { buildMemoryDeck } from '@/lib/game/memoryDeck';
import { GRID_LEVEL_BY_ID, type GridLevelId } from '@/lib/gamification/gridProgression';
import { FlavorTip } from '@/components/game/FlavorTip';
import { MemoryCard } from '@/components/game/MemoryCard';
import { useMemoryGameFlavor } from '@/hooks/useMemoryGameFlavor';
import { WalletHeader } from '@/components/wallet/WalletHeader';
import { BongaShopModal } from '@/components/gamification/BongaShopModal';
import { GameEndBar } from '@/components/gamification/GameEndBar';
import { WinCelebrationFx } from '@/components/gamification/WinCelebrationFx';
import { MemoryTutorial } from '@/components/game/MemoryTutorial';
import { useMemoryTutorial } from '@/hooks/useMemoryTutorial';

const SAFARI_ACCENT = {
  primary: '#10b981',
  secondary: '#fbbf24',
  border: 'rgba(16, 185, 129, 0.35)',
  glow: 'rgba(16, 185, 129, 0.2)',
};

interface Card {
  id: number;
  value: string;
  flipped: boolean;
  matched: boolean;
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
  const { onWin, cardBackClass, canStartGame, isGridUnlocked, getGridProgress } = useGamification();
  const { showStartFlavor, showWinFlavor, onMismatch, resetMismatchCounter } = useMemoryGameFlavor('safari');
  const { tutorialOpen, runWithTutorial, completeTutorial } = useMemoryTutorial({ showOnFirstVisit: true });

  const [gameState, setGameState] = useState<'title' | 'playing' | 'won'>('title');
  const [gridLevelId, setGridLevelId] = useState<GridLevelId>('3x3');
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const [showSafariWin, setShowSafariWin] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('gs-preferred-skin', 'safari');
  }, []);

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
      setGridLevelId(levelId);
      setCards(generateCards(levelId));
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

  const handleWin = useCallback((finalMoves: number) => {
    const baseScore = 1200 - finalMoves * 25;
    const bonus = Math.max(0, 600 - moves * 8);
    const totalScore = Math.max(420, baseScore + bonus + streak * 40);

    setScore(totalScore);
    setGameState('won');
    setShowSafariWin(true);

    setTimeout(() => {
      setShowSafariWin(false);
      const level = GRID_LEVEL_BY_ID[gridLevelId];
      const result = onWin({ moves: finalMoves, pairs: level.pairs, gridLevelId, score: totalScore }, 'safari');
      showWinFlavor(result, finalMoves);
    }, 2800);
  }, [moves, streak, gridLevelId, onWin, showWinFlavor]);

  const flipCard = useCallback((cardId: number) => {
    if (isProcessing || flippedCards.length === 2) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    playCardFlipSound();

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

          const totalMatches = newCards.length / 2;
          if (matches + 1 === totalMatches) {
            handleWin(moves + 1);
          }
          setIsProcessing(false);
        }, 700);
      } else {
        onMismatch();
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
  }, [flippedCards, cards, moves, matches, isProcessing, handleWin, onMismatch]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key === 'r' || e.key === 'R') && gameState === 'playing') {
        setGameState('title');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState]);

  const currentConfig = GRID_LEVEL_BY_ID[gridLevelId];
  const progress = Math.floor((matches / currentConfig.pairs) * 100);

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
            <WalletHeader
              accent={{
                chip: '#10b981',
                button: '!bg-emerald-600/10 hover:!bg-emerald-600/20 !border-emerald-500/30',
                address: '#fbbf24',
                border: 'rgba(16, 185, 129, 0.3)',
              }}
            />

            <Link href="/" className="hidden md:inline-flex px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:bg-white/10 transition">
              All Skins
            </Link>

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
              Match lions, elephants, gorillas, and more across dense jungle wilds. Find every pair
              to complete the board and sync the wild.
            </p>

            <div className="max-w-md mx-auto mb-6">
              <FlavorTip skin="safari" accent="#22c55e" />
            </div>

            <GridLevelSelector
              accent={SAFARI_ACCENT}
              selectedId={gridLevelId}
              onSelect={setGridLevelId}
              onStart={startGame}
            />

            <div className="mb-8 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="mb-14">
              <SkinSwitcher active="safari" />
            </div>

            <TitleGamificationHub accent={SAFARI_ACCENT} skinId="safari" />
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
                <GridProgressChip levelId={gridLevelId} accentColor="#10b981" />
                <div className="font-mono text-sm text-white/50 mt-1">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-amber-400">{score}</div>
              </div>
            </div>

            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="memory-board-wrap relative">
              <div
                className="memory-board bg-[#0f2918]/60 border border-emerald-600/30 rounded-3xl shadow-[0_0_40px_rgba(34,197,94,0.1),inset_0_0_30px_rgba(132,204,22,0.06)]"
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
                      frontClassName={`safari-card-front flex items-center justify-center ${cardBackClass}`}
                      backClassName="safari-card-back safari-glow memory-theme-card-back"
                      backStyle={{
                        borderColor: theme.color,
                        boxShadow: `0 0 22px ${theme.color}55, inset 0 0 18px ${theme.color}22`,
                      }}
                      front={
                        <div className="memory-card-icon-wrap">
                          <span className="memory-card-face-mark text-emerald-300/50" style={{ textShadow: '0 0 12px #22c55e' }}>🌿</span>
                        </div>
                      }
                      back={
                        <>
                          <div className="memory-card-icon-wrap">
                            <SafariCardIcon type={theme.value} className="safari-card-art" />
                          </div>
                          <div className="memory-card-label" style={{ color: theme.color }}>{theme.label}</div>
                        </>
                      }
                    />
                  );
                })}
              </div>

              <div className="flex justify-between text-xs text-emerald-300/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.pairs}</div>
                <div>{progress}% WILD SYNC</div>
              </div>
            </div>

            <GameEndBar
              score={score}
              accent={SAFARI_ACCENT}
              gridLevelId={gridLevelId}
              gameComplete={gameState === 'won'}
              onNextLevel={(id) => startGame(id)}
              onShopOpen={() => setShopOpen(true)}
              onEnd={() => setGameState('title')}
              onRestart={() => startGame(gridLevelId)}
              endLabel="LEAVE CAMP"
              restartLabel={`RESTART ${currentConfig.label}`}
              claimClassName="px-8 py-2.5 text-sm rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-500 text-[#0f2918] font-medium disabled:opacity-70"
              onClaimSuccess={() => {
                setScore(0);
                setGameState('title');
              }}
            />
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

        <WinCelebrationFx active={showSafariWin || gameState === 'won'} />
      </div>

      <BongaShopModal open={shopOpen} onClose={() => setShopOpen(false)} accent={SAFARI_ACCENT} skinId="safari" />
      <MemoryTutorial open={tutorialOpen} theme="safari" onComplete={completeTutorial} />

      <div className="text-center text-[10px] text-emerald-500/40 pb-10 font-mono tracking-widest relative z-10">
        GROKSIGHT.COM — JUNGLE SAFARI — POWERED BY GROK EXPLORER AI
      </div>
    </div>
  );
}