import { ALL_SKINS } from './skins';
import type { AchievementDef, GamificationState, SkinId } from './types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_win',
    title: 'First Connection',
    description: 'Complete your first memory match.',
    icon: '🎯',
    reward: [{ type: 'bonga', amount: 50 }, { type: 'xp', amount: 40 }],
  },
  {
    id: 'first_perfect',
    title: 'First Perfect Game',
    description: 'Win with the minimum possible moves.',
    icon: '💎',
    reward: [{ type: 'bonga', amount: 150 }, { type: 'xp', amount: 120 }],
  },
  {
    id: 'seven_day_streak',
    title: '7 Day Streak',
    description: 'Claim daily rewards 7 days in a row.',
    icon: '🔥',
    reward: [
      { type: 'bonga', amount: 300 },
      { type: 'card_back', cardBackId: 'golden' },
    ],
  },
  {
    id: 'hundred_matches',
    title: '100 Matches',
    description: 'Complete 100 winning games across all skins.',
    icon: '🏅',
    reward: [{ type: 'bonga', amount: 500 }, { type: 'xp', amount: 400 }],
  },
  {
    id: 'all_themes_mastered',
    title: 'All Themes Mastered',
    description: 'Win at least once in every GrokSight skin.',
    icon: '🌐',
    reward: [{ type: 'bonga', amount: 400 }, { type: 'card_back', cardBackId: 'holo' }],
  },
  {
    id: 'perfect_every_skin',
    title: 'Perfect in Every Skin',
    description: 'Score a perfect game in all six themes.',
    icon: '👑',
    reward: [
      { type: 'bonga', amount: 1000 },
      { type: 'card_back', cardBackId: 'legendary' },
    ],
  },
  {
    id: 'level_10',
    title: 'Memory Master',
    description: 'Reach Level 10.',
    icon: '🧠',
    reward: [{ type: 'bonga', amount: 250 }, { type: 'xp', amount: 200 }],
  },
  {
    id: 'fifty_wins',
    title: 'Dedicated Player',
    description: 'Complete 50 winning games.',
    icon: '⭐',
    reward: [{ type: 'bonga', amount: 200 }, { type: 'xp', amount: 150 }],
  },
  {
    id: 'farm_champion',
    title: 'Farm Champion',
    description: 'Win 25 games on the Farmyard skin.',
    icon: '🌾',
    hidden: true,
    reward: [{ type: 'bonga', amount: 175 }],
  },
  {
    id: 'cosmic_explorer',
    title: 'Cosmic Explorer',
    description: 'Win 25 games in deep space.',
    icon: '🚀',
    hidden: true,
    reward: [{ type: 'bonga', amount: 175 }],
  },
];

export function getAchievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

function hasWonAllSkins(state: GamificationState): boolean {
  return ALL_SKINS.every((skin) => (state.winsBySkin[skin] ?? 0) >= 1);
}

function hasPerfectAllSkins(state: GamificationState): boolean {
  return ALL_SKINS.every((skin) => (state.perfectBySkin[skin] ?? 0) >= 1);
}

function skinWins(state: GamificationState, skin: SkinId): number {
  return state.winsBySkin[skin] ?? 0;
}

export function evaluateAchievements(state: GamificationState): string[] {
  const unlocked = new Set(state.achievementsUnlocked);
  const candidates: { id: string; met: boolean }[] = [
    { id: 'first_win', met: state.totalWins >= 1 },
    { id: 'first_perfect', met: state.perfectGames >= 1 },
    { id: 'seven_day_streak', met: state.bestLoginStreak >= 7 },
    { id: 'fifty_wins', met: state.totalWins >= 50 },
    { id: 'hundred_matches', met: state.totalWins >= 100 },
    { id: 'all_themes_mastered', met: hasWonAllSkins(state) },
    { id: 'perfect_every_skin', met: hasPerfectAllSkins(state) },
    { id: 'level_10', met: state.level >= 10 },
    { id: 'farm_champion', met: skinWins(state, 'farm') >= 25 },
    { id: 'cosmic_explorer', met: skinWins(state, 'cosmic') >= 25 },
  ];

  const newlyUnlocked: string[] = [];
  for (const { id, met } of candidates) {
    if (met && !unlocked.has(id)) {
      newlyUnlocked.push(id);
      unlocked.add(id);
    }
  }
  return newlyUnlocked;
}