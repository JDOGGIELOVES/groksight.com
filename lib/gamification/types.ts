export type SkinId = 'cosmic' | 'farm' | 'cyberpunk' | 'ocean' | 'dino' | 'safari';

export type CardBackId =
  | 'default'
  | 'ember'
  | 'neon'
  | 'aurora'
  | 'void'
  | 'golden'
  | 'holo'
  | 'legendary';

export type AchievementRewardType = 'bonga' | 'xp' | 'card_back';

export interface AchievementReward {
  type: AchievementRewardType;
  amount?: number;
  cardBackId?: CardBackId;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  hidden?: boolean;
  reward: AchievementReward[];
}

export interface GamificationState {
  xp: number;
  level: number;
  bongaBalance: number;
  totalWins: number;
  perfectGames: number;
  loginStreak: number;
  bestLoginStreak: number;
  lastDailyClaimDate: string | null;
  achievementsUnlocked: string[];
  winsBySkin: Partial<Record<SkinId, number>>;
  perfectBySkin: Partial<Record<SkinId, number>>;
  unlockedCardBacks: CardBackId[];
  selectedCardBack: CardBackId;
  totalDailyClaims: number;
}

export interface WinResult {
  xpGained: number;
  bongaGained: number;
  levelUps: number;
  newAchievements: AchievementDef[];
  perfect: boolean;
  rateLimited?: boolean;
}

export interface DailyClaimResult {
  points: number;
  xp: number;
  bonga: number;
  streak: number;
  alreadyClaimed: boolean;
  newAchievements: AchievementDef[];
}

export interface SecurityBlockedResult {
  blocked: true;
  reason: string;
}

export interface DifficultyKey {
  easy: number;
  medium: number;
  hard: number;
}