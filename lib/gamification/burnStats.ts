import { SHOP_BURN_RATE } from './shop';

export const FLAME_TIERS = [
  { id: 'spark', name: 'Spark', min: 0, emoji: '✨', color: '#fbbf24' },
  { id: 'ember', name: 'Ember', min: 100, emoji: '🔥', color: '#f97316' },
  { id: 'blaze', name: 'Blaze', min: 500, emoji: '🔥🔥', color: '#ef4444' },
  { id: 'inferno', name: 'Inferno', min: 2_000, emoji: '🌋', color: '#dc2626' },
  { id: 'supernova', name: 'Supernova', min: 10_000, emoji: '☄️', color: '#ff6b00' },
] as const;

export type FlameTierId = (typeof FLAME_TIERS)[number]['id'];

export type FlameTier = (typeof FLAME_TIERS)[number];

export function getFlameTier(burned: number) {
  let tier: FlameTier = FLAME_TIERS[0];
  for (const t of FLAME_TIERS) {
    if (burned >= t.min) tier = t;
  }
  const idx = FLAME_TIERS.findIndex((t) => t.id === tier.id);
  const next = FLAME_TIERS[idx + 1];
  const progress = next
    ? Math.min(100, ((burned - tier.min) / (next.min - tier.min)) * 100)
    : 100;
  return {
    tier,
    next,
    progress,
    burned,
    toNext: next ? Math.max(0, next.min - burned) : 0,
  };
}

export function estimatePurchasesFromBurn(burned: number): number {
  if (burned <= 0) return 0;
  const avgBurnPerPurchase = 70;
  return Math.max(1, Math.round(burned / avgBurnPerPurchase));
}

export function burnPercentLabel(): string {
  return `${Math.round(SHOP_BURN_RATE * 100)}%`;
}