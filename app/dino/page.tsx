"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiveRadioPlayer } from '@/components/audio/LiveRadioPlayer';
import { playCardFlipSound } from '@/components/audio/cardFlipSound';
import { SkinSwitcher } from '@/components/SkinSwitcher';
import { toast } from 'sonner';
import Link from 'next/link';
import { DinoCardIcon, DinoWinTrex } from '@/components/dino/DinoCardIcon';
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

const DINO_ACCENT = {
  primary: '#84cc16',
  secondary: '#f97316',
  border: 'rgba(132, 204, 22, 0.35)',
  glow: 'rgba(132, 204, 22, 0.2)',
};

interface Card {
  id: number;
  value: string;
  flipped: boolean;
  matched: boolean;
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
  const { onWin, cardBackClass, canStartGame, isGridUnlocked, getGridProgress } = useGamification();
  const { showStartFlavor, showWinFlavor, onMismatch, resetMismatchCounter } = useMemoryGameFlavor('dino');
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

  const [showDinoWin, setShowDinoWin] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('gs-preferred-skin', 'dino');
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
    setShowDinoWin(true);

    setTimeout(() => {
      setShowDinoWin(false);
      const level = GRID_LEVEL_BY_ID[gridLevelId];
      const result = onWin({ moves: finalMoves, pairs: level.pairs, gridLevelId, score: totalScore }, 'dino');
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
            <WalletHeader
              accent={{
                chip: '#84cc16',
                button: '!bg-lime-600/10 hover:!bg-lime-600/20 !border-lime-500/30',
                address: '#fb923c',
                border: 'rgba(132, 204, 22, 0.3)',
              }}
            />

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
              Match dinosaurs and jungle relics across lush prehistoric wilds. Find every pair
              to complete the board and sync the era.
            </p>

            <div className="max-w-md mx-auto mb-6">
              <FlavorTip skin="dino" accent="#84cc16" />
            </div>

            <GridLevelSelector
              accent={DINO_ACCENT}
              selectedId={gridLevelId}
              onSelect={setGridLevelId}
              onStart={startGame}
            />

            <div className="mb-8 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="mb-14">
              <SkinSwitcher active="dino" />
            </div>

            <TitleGamificationHub accent={DINO_ACCENT} skinId="dino" />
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
                <GridProgressChip levelId={gridLevelId} accentColor="#84cc16" />
                <div className="font-mono text-sm text-white/50 mt-1">MOVES {moves}</div>
                <div className="text-4xl font-semibold tabular-nums tracking-[-1px] text-orange-400">{score}</div>
              </div>
            </div>

            <div className="mb-9 max-w-md mx-auto">
              <LiveRadioPlayer />
            </div>

            <div className="memory-board-wrap relative">
              <div
                className="memory-board bg-[#1a2e14]/60 border border-lime-600/30 rounded-3xl shadow-[0_0_40px_rgba(249,115,22,0.1),inset_0_0_30px_rgba(132,204,22,0.06)]"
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
                      frontClassName={`dino-card-front flex items-center justify-center ${cardBackClass}`}
                      backClassName="dino-card-back dino-glow memory-theme-card-back"
                      backStyle={{
                        borderColor: theme.color,
                        boxShadow: `0 0 22px ${theme.color}55, inset 0 0 18px ${theme.color}22`,
                      }}
                      front={
                        <div className="memory-card-icon-wrap">
                          <span className="memory-card-face-mark text-lime-300/50" style={{ textShadow: '0 0 12px #84cc16' }}>🦴</span>
                        </div>
                      }
                      back={
                        <>
                          <div className="memory-card-icon-wrap">
                            <DinoCardIcon type={theme.value} color={theme.color} className="dino-card-art" />
                          </div>
                          <div className="dino-card-label memory-card-label" style={{ color: theme.color }}>
                            {theme.label}
                          </div>
                        </>
                      }
                    />
                  );
                })}
              </div>

              <div className="flex justify-between text-xs text-lime-300/60 mt-3 px-1 font-mono">
                <div>MATCHES {matches} / {currentConfig.pairs}</div>
                <div>{progress}% ERA SYNC</div>
              </div>
            </div>

            <GameEndBar
              score={score}
              accent={DINO_ACCENT}
              gridLevelId={gridLevelId}
              gameComplete={gameState === 'won'}
              onNextLevel={(id) => startGame(id)}
              onShopOpen={() => setShopOpen(true)}
              onEnd={() => setGameState('title')}
              onRestart={() => startGame(gridLevelId)}
              endLabel="EXIT CAMP"
              restartLabel={`RESTART ${currentConfig.label}`}
              claimClassName="px-8 py-2.5 text-sm rounded-2xl bg-gradient-to-r from-lime-500 to-orange-500 text-[#1a2e14] font-medium disabled:opacity-70"
              onClaimSuccess={() => {
                setScore(0);
                setGameState('title');
              }}
            />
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

        <WinCelebrationFx active={showDinoWin || gameState === 'won'} />
      </div>

      <BongaShopModal open={shopOpen} onClose={() => setShopOpen(false)} accent={DINO_ACCENT} skinId="dino" />
      <MemoryTutorial open={tutorialOpen} theme="dino" onComplete={completeTutorial} />

      <div className="text-center text-[10px] text-lime-500/40 pb-10 font-mono tracking-widest relative z-10">
        GROKSIGHT.COM — DINO PREHISTORIC — POWERED BY GROK EXPLORER
      </div>
    </div>
  );
}