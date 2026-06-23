'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { toast } from 'sonner';
import {
  ACHIEVEMENTS,
  canClaimDaily,
  claimDailyReward,
  getActiveBoosterSummary,
  getCardBackClass,
  getGamificationSnapshot,
  getWinAnimationClass,
  isThemeUnlocked,
  previewDailyReward,
  canPlayGame,
  purchaseShopItem,
  recordWin,
  selectCardBack,
  selectWinAnimation,
  xpToNextLevel,
  GRID_LEVEL_BY_ID,
  getActiveGridProgress,
  getGridUnlockProgress,
  isGridLevelUnlocked,
  type AchievementDef,
  type CardBackId,
  type GamificationState,
  type GridLevelId,
  type RecordWinInput,
  type ShopItemId,
  type ShopPurchaseResult,
  type SkinId,
  type WinAnimationId,
} from '@/lib/gamification';
import { getGridUnlockFlavor, getLevelUpFlavor } from '@/lib/game/flavorText';

interface GamificationContextValue {
  state: GamificationState;
  refresh: () => void;
  canClaim: boolean;
  dailyPreview: ReturnType<typeof previewDailyReward>;
  levelProgress: ReturnType<typeof xpToNextLevel>;
  claimDaily: () => void;
  onWin: (input: Omit<RecordWinInput, 'skin'>, skin: SkinId) => ReturnType<typeof recordWin>;
  canStartGame: () => ReturnType<typeof canPlayGame>;
  setCardBack: (id: CardBackId) => void;
  setWinAnimation: (id: WinAnimationId) => void;
  purchaseItem: (itemId: ShopItemId) => ShopPurchaseResult;
  isThemeUnlocked: (themeId: SkinId) => boolean;
  isGridUnlocked: (levelId: GridLevelId) => boolean;
  getGridProgress: (levelId: GridLevelId) => ReturnType<typeof getGridUnlockProgress>;
  activeGridProgress: () => ReturnType<typeof getActiveGridProgress>;
  cardBackClass: string;
  winAnimationClass: string;
  boosterSummary: string[];
  achievements: AchievementDef[];
}

const GamificationContext = createContext<GamificationContextValue | null>(null);

function notifyAchievements(achievements: AchievementDef[]) {
  for (const a of achievements) {
    toast.success(`Trophy unlocked: ${a.title}`, {
      description: a.description,
      duration: 5000,
    });
  }
}

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GamificationState>(() => getGamificationSnapshot());

  const refresh = useCallback(() => {
    setState(getGamificationSnapshot());
  }, []);

  useEffect(() => {
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gs-gamification') refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  const canClaim = canClaimDaily(state);
  const dailyPreview = previewDailyReward(state);
  const levelProgress = xpToNextLevel(state.xp, state.level);
  const cardBackClass = getCardBackClass(state.selectedCardBack);
  const winAnimationClass = getWinAnimationClass(state.selectedWinAnimation);
  const boosterSummary = getActiveBoosterSummary(state);

  const claimDaily = useCallback(() => {
    const result = claimDailyReward();
    if (result.alreadyClaimed) {
      toast.info('Daily bonus already claimed today');
      refresh();
      return;
    }
    refresh();
    notifyAchievements(result.newAchievements);
    toast.success(`Daily bonus claimed! +${result.points} pts`, {
      description: `Day ${result.streak} streak · +${result.xp} XP · +${result.bonga} $BONGA`,
      duration: 5500,
    });
  }, [refresh]);

  const canStartGame = useCallback(() => canPlayGame(), []);

  const onWin = useCallback(
    (input: Omit<RecordWinInput, 'skin'>, skin: SkinId) => {
      const result = recordWin({ ...input, skin });
      refresh();
      if (result.rateLimited) {
        toast.info('Hourly play limit reached', {
          description: 'This match still counts for fun — rewards resume after a short break.',
          duration: 5000,
        });
        return result;
      }
      notifyAchievements(result.newAchievements);
      if (result.newlyUnlockedGrid) {
        const next = GRID_LEVEL_BY_ID[result.newlyUnlockedGrid];
        const lore = getGridUnlockFlavor(skin, result.newlyUnlockedGrid, next);
        toast.success(lore.title, {
          description: lore.description,
          duration: 6500,
        });
      }
      if (result.levelUps > 0) {
        const lvl = getGamificationSnapshot().level;
        const lore = getLevelUpFlavor(skin, lvl);
        toast.success(lore.title, {
          description: lore.description ?? 'New card backs and theme boosts unlocked.',
          duration: 5000,
        });
      }
      if (result.suspiciousActivity) {
        toast.warning('Activity review', {
          description: 'Too many perfect games detected — rewards reduced for 24h. On-chain claims paused.',
          duration: 7000,
        });
      } else if (result.rewardPenaltyApplied) {
        toast.info('Reduced rewards active', {
          description: 'Previous activity flag — earning 25% $BONGA until the review window ends.',
          duration: 5000,
        });
      }
      return result;
    },
    [refresh]
  );

  const setCardBack = useCallback(
    (id: CardBackId) => {
      if (selectCardBack(id)) refresh();
    },
    [refresh]
  );

  const setWinAnimation = useCallback(
    (id: WinAnimationId) => {
      if (selectWinAnimation(id)) refresh();
    },
    [refresh]
  );

  const purchaseItem = useCallback(
    (itemId: ShopItemId) => {
      const result = purchaseShopItem(itemId);
      if (result.ok) refresh();
      return result;
    },
    [refresh]
  );

  const checkThemeUnlocked = useCallback(
    (themeId: SkinId) => isThemeUnlocked(themeId, state),
    [state]
  );

  const isGridUnlocked = useCallback(
    (levelId: GridLevelId) => isGridLevelUnlocked(levelId, state),
    [state]
  );

  const getGridProgress = useCallback(
    (levelId: GridLevelId) => getGridUnlockProgress(levelId, state),
    [state]
  );

  const activeGridProgress = useCallback(() => getActiveGridProgress(state), [state]);

  const value = useMemo(
    () => ({
      state,
      refresh,
      canClaim,
      dailyPreview,
      levelProgress,
      claimDaily,
      onWin,
      canStartGame,
      setCardBack,
      setWinAnimation,
      purchaseItem,
      isThemeUnlocked: checkThemeUnlocked,
      isGridUnlocked,
      getGridProgress,
      activeGridProgress,
      cardBackClass,
      winAnimationClass,
      boosterSummary,
      achievements: ACHIEVEMENTS,
    }),
    [
      state,
      refresh,
      canClaim,
      dailyPreview,
      levelProgress,
      claimDaily,
      onWin,
      canStartGame,
      setCardBack,
      setWinAnimation,
      purchaseItem,
      checkThemeUnlocked,
      isGridUnlocked,
      getGridProgress,
      activeGridProgress,
      cardBackClass,
      winAnimationClass,
      boosterSummary,
    ]
  );

  return (
    <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>
  );
}

export function useGamification() {
  const ctx = useContext(GamificationContext);
  if (!ctx) {
    throw new Error('useGamification must be used within GamificationProvider');
  }
  return ctx;
}