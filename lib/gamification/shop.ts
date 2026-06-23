import { recordBurnEvent, reportCommunityBurn } from './burnLedger';
import { CARD_BACKS } from './cardBacks';
import { loadGamificationState, saveGamificationState } from './storage';
import { ALL_SKINS, SKIN_LABELS } from './skins';
import type {
  ActiveBoosters,
  CardBackId,
  GamificationState,
  ShopItemCategory,
  ShopItemId,
  ShopPurchaseResult,
  SkinId,
  WinAnimationId,
} from './types';

/** 7% of every purchase is burned — deflationary demand driver */
export const SHOP_BURN_RATE = 0.07;

export const FREE_THEMES: SkinId[] = ['cosmic', 'farm'];

export interface ShopItemDef {
  id: ShopItemId;
  category: ShopItemCategory;
  name: string;
  description: string;
  price: number;
  icon: string;
  consumable?: boolean;
  cardBackId?: CardBackId;
  animationId?: WinAnimationId;
  themeId?: SkinId;
  nftMint?: string;
  booster?: {
    scoreGames?: number;
    scoreMultiplier?: number;
    dailyBonusPct?: number;
    dailyBonusHours?: number;
    streakShield?: boolean;
  };
}

export const SHOP_CATALOG: ShopItemDef[] = [
  {
    id: 'nft-genesis',
    category: 'nft',
    name: 'BONGA Genesis #001',
    description: 'First-edition BONGA collectible. Display in your vault forever.',
    price: 2500,
    icon: '🪙',
    nftMint: 'BongaGenesis001',
  },
  {
    id: 'nft-cosmic',
    category: 'nft',
    name: 'Cosmic BONGA #042',
    description: 'Nebula-tier BONGA NFT from the deep-space collection.',
    price: 1800,
    icon: '🌌',
    nftMint: 'BongaCosmic042',
  },
  {
    id: 'nft-farm',
    category: 'nft',
    name: 'Farm BONGA #108',
    description: 'Barnyard edition — the herd approves.',
    price: 1500,
    icon: '🐄',
    nftMint: 'BongaFarm108',
  },
  {
    id: 'nft-legend',
    category: 'nft',
    name: 'Legend BONGA #007',
    description: 'Ultra-rare golden BONGA. Crown jewel of any vault.',
    price: 5000,
    icon: '👑',
    nftMint: 'BongaLegend007',
  },
  {
    id: 'back-prism',
    category: 'card_back',
    name: 'Prism Shard',
    description: 'Refracting crystal card face — shop exclusive.',
    price: 800,
    icon: '💎',
    cardBackId: 'prism',
  },
  {
    id: 'back-plasma',
    category: 'card_back',
    name: 'Plasma Grid',
    description: 'Cyber plasma weave with animated pulse.',
    price: 1200,
    icon: '⚡',
    cardBackId: 'plasma',
  },
  {
    id: 'back-midnight',
    category: 'card_back',
    name: 'Midnight Bloom',
    description: 'Dark floral pattern for night-owl players.',
    price: 950,
    icon: '🌙',
    cardBackId: 'midnight',
  },
  {
    id: 'back-bonga',
    category: 'card_back',
    name: 'BONGA Crest',
    description: 'Official $BONGA crest — flex your vault.',
    price: 2000,
    icon: '🏆',
    cardBackId: 'bonga_coin',
  },
  {
    id: 'anim-confetti',
    category: 'animation',
    name: 'Confetti Burst',
    description: 'Classic celebration shower on every win.',
    price: 600,
    icon: '🎉',
    animationId: 'confetti',
  },
  {
    id: 'anim-neon',
    category: 'animation',
    name: 'Neon Burst',
    description: 'Electric pulse radiates from the board.',
    price: 900,
    icon: '✨',
    animationId: 'neon_burst',
  },
  {
    id: 'anim-coins',
    category: 'animation',
    name: 'Coin Shower',
    description: '$BONGA rains down on victory.',
    price: 750,
    icon: '💰',
    animationId: 'coin_shower',
  },
  {
    id: 'anim-aurora',
    category: 'animation',
    name: 'Aurora Wave',
    description: 'Northern lights sweep across your win screen.',
    price: 1100,
    icon: '🌈',
    animationId: 'aurora_wave',
  },
  {
    id: 'boost-score-5',
    category: 'booster',
    name: 'Score Surge ×5',
    description: '+50% $BONGA on your next 5 wins.',
    price: 400,
    icon: '📈',
    consumable: true,
    booster: { scoreGames: 5, scoreMultiplier: 1.5 },
  },
  {
    id: 'boost-score-10',
    category: 'booster',
    name: 'Score Surge ×10',
    description: '+50% $BONGA on your next 10 wins.',
    price: 700,
    icon: '🚀',
    consumable: true,
    booster: { scoreGames: 10, scoreMultiplier: 1.5 },
  },
  {
    id: 'boost-daily',
    category: 'booster',
    name: 'Daily Doubler',
    description: '+100% on daily login bonus for 24 hours.',
    price: 350,
    icon: '☀️',
    consumable: true,
    booster: { dailyBonusPct: 100, dailyBonusHours: 24 },
  },
  {
    id: 'boost-streak',
    category: 'booster',
    name: 'Streak Shield',
    description: 'Protects your login streak if you miss one day.',
    price: 500,
    icon: '🛡️',
    consumable: true,
    booster: { streakShield: true },
  },
  {
    id: 'theme-cyberpunk',
    category: 'theme',
    name: SKIN_LABELS.cyberpunk,
    description: 'Permanent unlock — neon megacity skin.',
    price: 500,
    icon: '🌃',
    themeId: 'cyberpunk',
  },
  {
    id: 'theme-ocean',
    category: 'theme',
    name: SKIN_LABELS.ocean,
    description: 'Permanent unlock — underwater reef skin.',
    price: 800,
    icon: '🐠',
    themeId: 'ocean',
  },
  {
    id: 'theme-dino',
    category: 'theme',
    name: SKIN_LABELS.dino,
    description: 'Permanent unlock — prehistoric jungle skin.',
    price: 1000,
    icon: '🦖',
    themeId: 'dino',
  },
  {
    id: 'theme-safari',
    category: 'theme',
    name: SKIN_LABELS.safari,
    description: 'Permanent unlock — wild safari skin.',
    price: 1200,
    icon: '🦁',
    themeId: 'safari',
  },
];

export const SHOP_BY_ID: Record<ShopItemId, ShopItemDef> = Object.fromEntries(
  SHOP_CATALOG.map((item) => [item.id, item])
);

export const SHOP_CATEGORIES: { id: ShopItemCategory; label: string; icon: string }[] = [
  { id: 'nft', label: 'BONGA NFTs', icon: '🪙' },
  { id: 'card_back', label: 'Card Backs', icon: '🃏' },
  { id: 'animation', label: 'Win FX', icon: '✨' },
  { id: 'booster', label: 'Boosters', icon: '⚡' },
  { id: 'theme', label: 'Themes', icon: '🎨' },
];

export function calcBurnAmount(price: number): number {
  return Math.max(1, Math.floor(price * SHOP_BURN_RATE));
}

export function isThemeUnlocked(themeId: SkinId, state?: GamificationState): boolean {
  const s = state ?? loadGamificationState();
  if (FREE_THEMES.includes(themeId)) return true;
  return s.unlockedThemes.includes(themeId);
}

export function isShopItemOwned(item: ShopItemDef, state: GamificationState): boolean {
  if (item.category === 'nft' && item.nftMint) {
    return state.ownedNftIds.includes(item.nftMint);
  }
  if (item.category === 'card_back' && item.cardBackId) {
    return state.unlockedCardBacks.includes(item.cardBackId);
  }
  if (item.category === 'animation' && item.animationId) {
    return state.unlockedWinAnimations.includes(item.animationId);
  }
  if (item.category === 'theme' && item.themeId) {
    return isThemeUnlocked(item.themeId, state);
  }
  if (item.category === 'booster' && item.consumable) {
    return false;
  }
  return false;
}

function applyBooster(state: GamificationState, booster: NonNullable<ShopItemDef['booster']>): void {
  const boosters: ActiveBoosters = { ...state.activeBoosters };

  if (booster.scoreGames && booster.scoreMultiplier) {
    const existing = boosters.scoreMultiplier;
    boosters.scoreMultiplier = {
      multiplier: booster.scoreMultiplier,
      gamesRemaining: (existing?.gamesRemaining ?? 0) + booster.scoreGames,
    };
  }

  if (booster.dailyBonusPct && booster.dailyBonusHours) {
    boosters.dailyBonusPct = booster.dailyBonusPct;
    boosters.dailyBonusExpiresAt = Date.now() + booster.dailyBonusHours * 60 * 60 * 1000;
  }

  if (booster.streakShield) {
    boosters.streakShield = true;
  }

  state.activeBoosters = boosters;
}

function grantShopItem(state: GamificationState, item: ShopItemDef): void {
  if (item.category === 'nft' && item.nftMint) {
    if (!state.ownedNftIds.includes(item.nftMint)) {
      state.ownedNftIds.push(item.nftMint);
    }
  }
  if (item.category === 'card_back' && item.cardBackId) {
    if (!state.unlockedCardBacks.includes(item.cardBackId)) {
      state.unlockedCardBacks.push(item.cardBackId);
    }
    state.selectedCardBack = item.cardBackId;
  }
  if (item.category === 'animation' && item.animationId) {
    if (!state.unlockedWinAnimations.includes(item.animationId)) {
      state.unlockedWinAnimations.push(item.animationId);
    }
    state.selectedWinAnimation = item.animationId;
  }
  if (item.category === 'theme' && item.themeId) {
    if (!state.unlockedThemes.includes(item.themeId)) {
      state.unlockedThemes.push(item.themeId);
    }
  }
  if (item.category === 'booster' && item.booster) {
    applyBooster(state, item.booster);
  }
}

export function purchaseShopItem(itemId: ShopItemId, state?: GamificationState): ShopPurchaseResult {
  const item = SHOP_BY_ID[itemId];
  if (!item) {
    return { ok: false, error: 'Item not found.' };
  }

  const s = state ?? loadGamificationState();

  if (!item.consumable && isShopItemOwned(item, s)) {
    return { ok: false, error: 'You already own this item.' };
  }

  if (s.bongaBalance < item.price) {
    return {
      ok: false,
      error: `Need ${item.price.toLocaleString()} $BONGA — you have ${s.bongaBalance.toLocaleString()}.`,
    };
  }

  const burned = calcBurnAmount(item.price);
  s.bongaBalance -= item.price;
  s.bongaSpent += item.price;
  s.bongaBurned += burned;

  grantShopItem(s, item);
  saveGamificationState(s);

  if (typeof window !== 'undefined') {
    recordBurnEvent({
      amount: burned,
      itemName: item.name,
      itemId: item.id,
      price: item.price,
    });
    void reportCommunityBurn(burned);
  }

  return {
    ok: true,
    itemId,
    pricePaid: item.price,
    burned,
    newBalance: s.bongaBalance,
  };
}

export function selectWinAnimation(animationId: WinAnimationId, state?: GamificationState): boolean {
  const s = state ?? loadGamificationState();
  if (animationId !== 'default' && !s.unlockedWinAnimations.includes(animationId)) {
    return false;
  }
  s.selectedWinAnimation = animationId;
  saveGamificationState(s);
  return true;
}

export function getWinAnimationClass(animationId: WinAnimationId): string {
  if (animationId === 'default') return '';
  return `gs-winfx-${animationId.replace(/_/g, '-')}`;
}

export function getActiveBoosterSummary(state?: GamificationState): string[] {
  const s = state ?? loadGamificationState();
  const lines: string[] = [];
  const { scoreMultiplier, dailyBonusPct, dailyBonusExpiresAt, streakShield } = s.activeBoosters;

  if (scoreMultiplier && scoreMultiplier.gamesRemaining > 0) {
    lines.push(
      `Score Surge: +${Math.round((scoreMultiplier.multiplier - 1) * 100)}% $BONGA · ${scoreMultiplier.gamesRemaining} games left`
    );
  }
  if (dailyBonusPct && dailyBonusExpiresAt && dailyBonusExpiresAt > Date.now()) {
    const hrs = Math.ceil((dailyBonusExpiresAt - Date.now()) / 3_600_000);
    lines.push(`Daily Doubler: +${dailyBonusPct}% bonus · ${hrs}h left`);
  }
  if (streakShield) {
    lines.push('Streak Shield: active');
  }
  return lines;
}

export function getShopCardBackPreview(id: CardBackId): string {
  return CARD_BACKS[id]?.name ?? id;
}

export function allThemesWithLockState(state?: GamificationState): { id: SkinId; locked: boolean }[] {
  const s = state ?? loadGamificationState();
  return ALL_SKINS.map((id) => ({
    id,
    locked: !isThemeUnlocked(id, s),
  }));
}