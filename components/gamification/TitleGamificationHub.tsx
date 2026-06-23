'use client';

import React, { useState } from 'react';
import { useGamification } from '@/context/GamificationContext';
import { BongaShop } from '@/components/gamification/BongaShop';
import { GuestVaultNotice } from '@/components/wallet/GuestVaultNotice';
import { CARD_BACKS, SECURITY_LIMITS, SHOP_BURN_RATE, getThemeBoostMultiplier } from '@/lib/gamification';
import type { CardBackId } from '@/lib/gamification';
import type { SkinId } from '@/lib/gamification/types';

export interface SkinAccent {
  primary: string;
  secondary: string;
  border: string;
  glow: string;
}

interface TitleGamificationHubProps {
  accent: SkinAccent;
  skinId?: SkinId;
}

export function TitleGamificationHub({ accent, skinId = 'cosmic' }: TitleGamificationHubProps) {
  const [tab, setTab] = useState<'play' | 'shop' | 'trophies'>('play');
  const {
    state,
    canClaim,
    dailyPreview,
    levelProgress,
    claimDaily,
    setCardBack,
    boosterSummary,
    achievements,
  } = useGamification();

  const themeBoost = Math.round((getThemeBoostMultiplier(state.level) - 1) * 100);
  const unlockedSet = new Set(state.achievementsUnlocked);

  return (
    <div className="max-w-3xl mx-auto text-left">
      <div
        className="flex rounded-2xl border p-1 mb-4"
        style={{ borderColor: accent.border, background: 'rgba(0,0,0,0.35)' }}
      >
        {(
          [
            { key: 'play' as const, label: '🎮 Progress' },
            { key: 'shop' as const, label: '🛒 Shop' },
            { key: 'trophies' as const, label: '🏆 Trophies' },
          ] as const
        ).map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={
              tab === key
                ? {
                    background: accent.glow,
                    color: '#fff',
                    boxShadow: `0 0 20px ${accent.primary}33`,
                  }
                : { color: 'rgba(255,255,255,0.55)' }
            }
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'play' && (
        <div className="space-y-4">
          <GuestVaultNotice variant="panel" />

          <div
            className="p-5 rounded-2xl border"
            style={{ borderColor: accent.border, background: 'rgba(0,0,0,0.3)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <div className="text-xs tracking-widest" style={{ color: accent.secondary }}>
                  LEVEL {state.level}
                </div>
                <div className="text-2xl font-semibold tabular-nums">
                  {state.xp.toLocaleString()} XP
                </div>
              </div>
              <div className="text-right text-sm text-white/60">
                {state.totalWins} wins · {state.perfectGames} perfect
                {themeBoost > 0 && (
                  <div style={{ color: accent.secondary }}>+{themeBoost}% theme boost</div>
                )}
              </div>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${levelProgress.progress}%`,
                  background: `linear-gradient(90deg, ${accent.primary}, ${accent.secondary})`,
                }}
              />
            </div>
            <div className="text-xs text-white/50 mt-1.5 font-mono">
              {levelProgress.current} / {levelProgress.required} XP to Level {state.level + 1}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className="p-5 rounded-2xl border"
              style={{ borderColor: accent.border, background: 'rgba(0,0,0,0.3)' }}
            >
              <div className="text-xs tracking-widest" style={{ color: accent.secondary }}>
                DAILY LOGIN BONUS
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <div className="text-4xl font-semibold tabular-nums">
                  {canClaim ? dailyPreview.points : '✓'}
                </div>
                {canClaim && (
                  <div className="text-lg text-white/50">
                    pts · Day {dailyPreview.streakDay}
                  </div>
                )}
              </div>
              <div className="text-sm text-white/60 mt-1">
                🔥 {state.loginStreak}-day streak
                {state.bestLoginStreak > state.loginStreak && (
                  <span> · best {state.bestLoginStreak}</span>
                )}
              </div>
              <button
                type="button"
                onClick={claimDaily}
                disabled={!canClaim}
                className="mt-4 w-full py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  background: canClaim ? accent.glow : 'rgba(255,255,255,0.08)',
                  border: `1px solid ${canClaim ? accent.primary : accent.border}`,
                }}
              >
                {canClaim
                  ? `Claim +${dailyPreview.bonga} $BONGA · +${dailyPreview.xp} XP`
                  : 'Claimed today — see you tomorrow!'}
              </button>
            </div>

            <div
              className="p-5 rounded-2xl border"
              style={{ borderColor: accent.border, background: 'rgba(0,0,0,0.3)' }}
            >
              <div className="text-xs tracking-widest" style={{ color: accent.secondary }}>
                VAULT BALANCE
              </div>
              <div className="text-4xl font-semibold tabular-nums mt-1">
                {state.bongaBalance.toLocaleString()}
              </div>
              <div className="text-sm text-white/60 mt-1">
                Earn by playing · spend in Shop · {Math.round(SHOP_BURN_RATE * 100)}% burned
              </div>
              <div className="text-xs text-white/45 mt-3 font-mono">
                {state.bongaBurned.toLocaleString()} burned · {state.bongaSpent.toLocaleString()} spent ·{' '}
                {unlockedSet.size}/{achievements.length} trophies
              </div>
              {boosterSummary.length > 0 && (
                <div className="text-[10px] mt-2 font-mono" style={{ color: accent.secondary }}>
                  {boosterSummary.join(' · ')}
                </div>
              )}
              <div className="text-[10px] text-white/40 mt-2 leading-relaxed">
                On-chain claims: {SECURITY_LIMITS.MIN_VAULT_FOR_ONCHAIN_CLAIM.toLocaleString()} vault $BONGA ·{' '}
                {SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM} wins · {SECURITY_LIMITS.MAX_WALLET_CLAIMS_PER_24H}/24h ·
                you pay SOL fees
              </div>
            </div>
          </div>

          <div
            className="p-5 rounded-2xl border"
            style={{ borderColor: accent.border, background: 'rgba(0,0,0,0.3)' }}
          >
            <div className="text-xs tracking-widest mb-3" style={{ color: accent.secondary }}>
              CARD BACKS
            </div>
            <div className="flex flex-wrap gap-2">
              {state.unlockedCardBacks.map((id) => {
                const def = CARD_BACKS[id as CardBackId];
                const selected = state.selectedCardBack === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCardBack(id as CardBackId)}
                    className="px-3 py-2 rounded-xl text-xs border transition"
                    style={{
                      borderColor: selected ? accent.primary : accent.border,
                      background: selected ? accent.glow : 'rgba(255,255,255,0.05)',
                    }}
                    title={def.description}
                  >
                    {def.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'shop' && <BongaShop accent={accent} skinId={skinId} />}

      {tab === 'trophies' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {achievements.map((a) => {
            const unlocked = unlockedSet.has(a.id);
            return (
              <div
                key={a.id}
                className="p-4 rounded-2xl border transition"
                style={{
                  borderColor: unlocked ? accent.primary : accent.border,
                  background: unlocked ? `${accent.glow}` : 'rgba(0,0,0,0.25)',
                  opacity: unlocked || !a.hidden ? 1 : 0.55,
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{unlocked ? a.icon : a.hidden ? '❓' : '🔒'}</div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm">
                      {unlocked || !a.hidden ? a.title : 'Secret Trophy'}
                    </div>
                    <div className="text-xs text-white/55 mt-0.5">
                      {unlocked || !a.hidden ? a.description : 'Keep playing to discover this one.'}
                    </div>
                    {unlocked && (
                      <div className="text-[10px] mt-2 font-mono" style={{ color: accent.secondary }}>
                        {a.reward
                          .map((r) =>
                            r.type === 'bonga'
                              ? `+${r.amount} $BONGA`
                              : r.type === 'xp'
                                ? `+${r.amount} XP`
                                : `${r.cardBackId} card back`
                          )
                          .join(' · ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}