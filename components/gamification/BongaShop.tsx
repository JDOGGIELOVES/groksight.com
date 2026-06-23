'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useGamification } from '@/context/GamificationContext';
import {
  CARD_BACKS,
  SHOP_BURN_RATE,
  SHOP_CATALOG,
  SHOP_CATEGORIES,
  calcBurnAmount,
  isShopItemOwned,
  type ShopItemCategory,
  type ShopItemDef,
} from '@/lib/gamification';
import type { SkinId } from '@/lib/gamification/types';
import { fetchCommunityBurnStats } from '@/lib/gamification/burnLedger';
import { getThemeUnlockFlavor } from '@/lib/game/flavorText';
import type { SkinAccent } from './TitleGamificationHub';

interface BongaShopProps {
  accent: SkinAccent;
  compact?: boolean;
  skinId?: SkinId;
}

export function BongaShop({ accent, compact, skinId = 'cosmic' }: BongaShopProps) {
  const [category, setCategory] = useState<ShopItemCategory>('nft');
  const [communityBurned, setCommunityBurned] = useState<number | null>(null);
  const {
    state,
    purchaseItem,
    setCardBack,
    setWinAnimation,
    boosterSummary,
  } = useGamification();

  const items = useMemo(
    () => SHOP_CATALOG.filter((item) => item.category === category),
    [category]
  );

  useEffect(() => {
    fetchCommunityBurnStats().then((data) => {
      if (data) setCommunityBurned(data.communityBurned);
    });
  }, [state.bongaBurned]);

  const handlePurchase = (item: ShopItemDef) => {
    const result = purchaseItem(item.id);
    if (!result.ok) {
      toast.info('Purchase unavailable', { description: result.error });
      return;
    }
    const burned = result.burned ?? calcBurnAmount(item.price);
    const themeLore = item.category === 'theme' && item.themeId ? getThemeUnlockFlavor(item.themeId) : null;
    toast.success(themeLore?.title ?? `Purchased ${item.name}!`, {
      description: themeLore?.description
        ?? `−${item.price.toLocaleString()} $BONGA · ${burned} burned (${Math.round(SHOP_BURN_RATE * 100)}%)`,
      duration: themeLore ? 6500 : 5000,
    });
  };

  const handleEquip = (item: ShopItemDef) => {
    if (item.cardBackId) {
      setCardBack(item.cardBackId);
      toast.success(`Equipped ${item.name}`);
    }
    if (item.animationId) {
      setWinAnimation(item.animationId);
      toast.success(`Win FX: ${item.name}`);
    }
  };

  return (
    <div className={compact ? '' : 'space-y-4'}>
      <div
        className="p-4 sm:p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: accent.border, background: 'rgba(0,0,0,0.35)' }}
      >
        <div>
          <div className="text-xs tracking-widest" style={{ color: accent.secondary }}>
            $BONGA SHOP
          </div>
          <div className="text-2xl sm:text-3xl font-semibold tabular-nums mt-0.5">
            {state.bongaBalance.toLocaleString()}
          </div>
          <div className="text-xs text-white/50 mt-1">
            Play → Earn → Spend · {Math.round(SHOP_BURN_RATE * 100)}% burned on every purchase
          </div>
        </div>
        <div className="text-right text-xs text-white/45 font-mono leading-relaxed">
          <div>{state.bongaSpent.toLocaleString()} spent</div>
          <div>{state.bongaBurned.toLocaleString()} burned (you)</div>
          {communityBurned !== null && (
            <div className="text-orange-300/80">{communityBurned.toLocaleString()} forge total</div>
          )}
          <div>{state.ownedNftIds.length} NFTs owned</div>
        </div>
      </div>

      {boosterSummary.length > 0 && (
        <div
          className="px-4 py-3 rounded-xl border text-xs font-mono"
          style={{ borderColor: accent.border, background: `${accent.glow}` }}
        >
          <span style={{ color: accent.secondary }}>ACTIVE BOOSTERS · </span>
          <span className="text-white/70">{boosterSummary.join(' · ')}</span>
        </div>
      )}

      <div
        className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none"
        style={{ scrollbarWidth: 'none' }}
      >
        {SHOP_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className="shrink-0 px-3 py-2 rounded-xl text-xs font-medium border transition whitespace-nowrap"
            style={
              category === cat.id
                ? {
                    background: accent.glow,
                    borderColor: accent.primary,
                    color: '#fff',
                  }
                : { borderColor: accent.border, color: 'rgba(255,255,255,0.55)' }
            }
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item) => {
          const owned = isShopItemOwned(item, state);
          const canAfford = state.bongaBalance >= item.price;
          const burn = calcBurnAmount(item.price);
          const equipped =
            (item.cardBackId && state.selectedCardBack === item.cardBackId) ||
            (item.animationId && state.selectedWinAnimation === item.animationId);

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl border transition"
              style={{
                borderColor: owned && !item.consumable ? accent.primary : accent.border,
                background: owned && !item.consumable ? `${accent.glow}` : 'rgba(0,0,0,0.28)',
              }}
            >
              <div className="flex items-start gap-3">
                <div className="text-3xl shrink-0">{item.icon}</div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm flex items-center gap-2 flex-wrap">
                    {item.name}
                    {owned && !item.consumable && (
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full border"
                        style={{ borderColor: accent.primary, color: accent.secondary }}
                      >
                        OWNED
                      </span>
                    )}
                    {equipped && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-white/80">
                        EQUIPPED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/55 mt-1 leading-relaxed">{item.description}</p>
                  <div className="text-[10px] text-white/40 mt-2 font-mono">
                    {item.price.toLocaleString()} $BONGA · {burn} burned
                    {item.cardBackId && (
                      <span className="ml-2 opacity-70">
                        preview: {CARD_BACKS[item.cardBackId]?.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-3">
                {owned && !item.consumable ? (
                  <>
                    {(item.cardBackId || item.animationId) && (
                      <button
                        type="button"
                        onClick={() => handleEquip(item)}
                        disabled={equipped}
                        className="flex-1 py-2 rounded-xl text-xs font-medium border transition disabled:opacity-50"
                        style={{
                          borderColor: accent.primary,
                          background: equipped ? 'transparent' : accent.glow,
                        }}
                      >
                        {equipped ? 'Equipped' : 'Equip'}
                      </button>
                    )}
                    {item.category === 'nft' && (
                      <span className="flex-1 py-2 text-center text-xs text-white/45 font-mono">
                        In your vault
                      </span>
                    )}
                    {item.category === 'theme' && (
                      <span className="flex-1 py-2 text-center text-xs text-emerald-400/90 font-mono">
                        Theme unlocked
                      </span>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePurchase(item)}
                    disabled={!canAfford}
                    className="flex-1 py-2 rounded-xl text-xs font-medium border transition disabled:opacity-45 disabled:cursor-not-allowed"
                    style={{
                      borderColor: canAfford ? accent.primary : accent.border,
                      background: canAfford ? accent.glow : 'rgba(255,255,255,0.05)',
                    }}
                  >
                    {item.consumable ? 'Buy & Activate' : 'Buy'}
                    {!canAfford && ' · need more $BONGA'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}