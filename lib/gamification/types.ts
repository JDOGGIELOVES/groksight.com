export type SkinId = 'cosmic' | 'farm' | 'cyberpunk' | 'ocean' | 'dino' | 'safari';

export type GridLevelId = '3x3' | '4x4' | '5x5' | '6x6' | '7x7' | '8x8';

export type CardBackId =
  | 'default'
  | 'ember'
  | 'neon'
  | 'aurora'
  | 'void'
  | 'golden'
  | 'holo'
  | 'legendary'
  | 'prism'
  | 'plasma'
  | 'midnight'
  | 'bonga_coin';

export type WinAnimationId = 'default' | 'confetti' | 'neon_burst' | 'coin_shower' | 'aurora_wave';

export type ShopItemCategory = 'nft' | 'card_back' | 'animation' | 'booster' | 'theme';

export type ShopItemId = string;

export interface ActiveBoosters {
  scoreMultiplier?: { multiplier: number; gamesRemaining: number };
  dailyBonusPct?: number;
  dailyBonusExpiresAt?: number;
  streakShield?: boolean;
}

export interface ShopPurchaseResult {
  ok: boolean;
  error?: string;
  itemId?: ShopItemId;
  pricePaid?: number;
  burned?: number;
  newBalance?: number;
}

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
  bongaBurned: number;
  bongaSpent: number;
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
  ownedNftIds: string[];
  unlockedWinAnimations: WinAnimationId[];
  selectedWinAnimation: WinAnimationId;
  unlockedThemes: SkinId[];
  activeBoosters: ActiveBoosters;
  gridWins: Partial<Record<GridLevelId, number>>;
  totalDailyClaims: number;
}

export interface WinResult {
  xpGained: number;
  bongaGained: number;
  levelUps: number;
  newAchievements: AchievementDef[];
  perfect: boolean;
  rateLimited?: boolean;
  suspiciousActivity?: boolean;
  rewardPenaltyApplied?: boolean;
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