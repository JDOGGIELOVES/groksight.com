'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useGamification } from '@/context/GamificationContext';
import {
  burnPercentLabel,
  getFlameTier,
} from '@/lib/gamification/burnStats';
import {
  fetchCommunityBurnStats,
  getBurnEvents,
  type BurnEvent,
} from '@/lib/gamification/burnLedger';
import { SHOP_BURN_RATE } from '@/lib/gamification';

export function BurnedBongaDashboard() {
  const { state } = useGamification();
  const [events, setEvents] = useState<BurnEvent[]>([]);
  const [community, setCommunity] = useState<{
    communityBurned: number;
    forgePurchases: number;
  } | null>(null);

  const personalBurned = state.bongaBurned;
  const communityBurned = community?.communityBurned ?? 0;
  const heroBurned = communityBurned > 0 ? communityBurned : personalBurned;
  const flame = useMemo(() => getFlameTier(heroBurned), [heroBurned]);

  const refresh = useCallback(() => {
    setEvents(getBurnEvents());
    fetchCommunityBurnStats().then((data) => {
      if (data) setCommunity(data);
    });
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 20_000);
    return () => clearInterval(id);
  }, [refresh, state.bongaBurned]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <motion.div
        className="burn-hero-card text-center relative overflow-hidden"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="burn-hero-flames" aria-hidden>
          <span className="burn-hero-flame burn-hero-flame--l" />
          <span className="burn-hero-flame burn-hero-flame--c" />
          <span className="burn-hero-flame burn-hero-flame--r" />
        </div>

        <p className="text-xs tracking-[0.35em] text-orange-300/80 uppercase mb-2">
          The Eternal Forge
        </p>
        <motion.div
          className="text-6xl sm:text-7xl md:text-8xl font-bold tabular-nums burn-counter-glow"
          key={heroBurned}
          initial={{ scale: 0.95, filter: 'brightness(1.4)' }}
          animate={{ scale: 1, filter: 'brightness(1)' }}
          transition={{ duration: 0.5 }}
          style={{ color: flame.tier.color }}
        >
          {heroBurned.toLocaleString()}
        </motion.div>
        <p className="text-lg text-white/70 mt-2">
          {communityBurned > 0
            ? '$BONGA burned across the multiverse forge'
            : "$BONGA you've sent to the flames"}
        </p>
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 text-sm">
          <span className="text-2xl" aria-hidden>
            {flame.tier.emoji}
          </span>
          <span className="font-semibold" style={{ color: flame.tier.color }}>
            {flame.tier.name} Tier
          </span>
          {flame.next && (
            <span className="text-white/45 text-xs">
              · {flame.toNext.toLocaleString()} to {flame.next.name}
            </span>
          )}
        </div>

        <div className="mt-6 max-w-md mx-auto">
          <div className="h-2.5 rounded-full bg-black/40 overflow-hidden border border-orange-500/20">
            <motion.div
              className="h-full rounded-full burn-progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${flame.progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Your burns',
            value: personalBurned,
            sub: `${burnPercentLabel()} of shop spend`,
            accent: '#f97316',
          },
          {
            label: 'Total spent',
            value: state.bongaSpent,
            sub: 'Shop purchases',
            accent: '#fb923c',
          },
          {
            label: 'Community forge',
            value: communityBurned,
            sub: 'Live on-chain counter',
            accent: '#ef4444',
          },
          {
            label: 'Forge strikes',
            value: community?.forgePurchases ?? events.length,
            sub: 'Purchase events',
            accent: '#ff6b00',
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            className="burn-stat-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
          >
            <div className="text-[10px] tracking-widest text-white/45 uppercase">{stat.label}</div>
            <div
              className="text-3xl font-semibold tabular-nums mt-1"
              style={{ color: stat.accent }}
            >
              {stat.value.toLocaleString()}
            </div>
            <div className="text-xs text-white/40 mt-1">{stat.sub}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="burn-panel">
          <h2 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
            <span aria-hidden>🔥</span> How burns work
          </h2>
          <p className="text-sm text-white/60 leading-relaxed mb-4">
            Every Shop purchase permanently destroys {burnPercentLabel()} of the price in $BONGA.
            Those tokens leave the economy forever — fueling the multiverse forge, neon ash in
            Cyberpunk, and pressure waves in the Ocean realm.
          </p>
          <ul className="text-sm text-white/55 space-y-2 list-disc pl-5">
            <li>Win $BONGA by playing across all realms</li>
            <li>Spend in the Shop on themes, NFTs, boosters, and cosmetics</li>
            <li>
              <strong className="text-orange-300">{burnPercentLabel()} burned</strong> on every
              purchase — deflationary by design
            </li>
            <li>Climb flame tiers as your personal burn total grows</li>
          </ul>
          <Link
            href="/shop"
            className="inline-block mt-5 px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-600 to-red-600 text-white text-sm font-semibold hover:from-orange-500 hover:to-red-500 transition shadow-lg shadow-orange-600/30"
          >
            Feed the forge → Shop
          </Link>
        </div>

        <div className="burn-panel">
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <span aria-hidden>🪙</span> Flame tiers
          </h2>
          <ul className="space-y-2">
            {[
              { name: 'Spark', min: 0, emoji: '✨' },
              { name: 'Ember', min: 100, emoji: '🔥' },
              { name: 'Blaze', min: 500, emoji: '🔥🔥' },
              { name: 'Inferno', min: 2000, emoji: '🌋' },
              { name: 'Supernova', min: 10000, emoji: '☄️' },
            ].map((t) => {
              const active = heroBurned >= t.min;
              return (
                <li
                  key={t.name}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border text-sm ${
                    active
                      ? 'border-orange-500/40 bg-orange-500/10 text-orange-100'
                      : 'border-white/8 bg-white/3 text-white/40'
                  }`}
                >
                  <span>
                    {t.emoji} {t.name}
                  </span>
                  <span className="font-mono text-xs">{t.min.toLocaleString()}+</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="burn-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span aria-hidden>📜</span> Recent burns
          </h2>
          <button
            type="button"
            onClick={refresh}
            className="text-xs text-orange-300/90 hover:text-orange-200 underline"
          >
            Refresh
          </button>
        </div>

        {events.length === 0 ? (
          <p className="text-sm text-white/50 py-8 text-center">
            No burns yet — visit the{' '}
            <Link href="/shop" className="text-orange-300 underline">
              Shop
            </Link>{' '}
            and {burnPercentLabel()} of your first purchase goes up in flames.
          </p>
        ) : (
          <ul className="space-y-2 max-h-72 overflow-y-auto burn-scroll">
            {events.map((ev, i) => (
              <motion.li
                key={ev.id}
                className="burn-event-row"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <span className="burn-event-flame" aria-hidden>
                  🔥
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-white truncate">{ev.itemName}</div>
                  <div className="text-[10px] text-white/40 font-mono">
                    {new Date(ev.timestamp).toLocaleString()}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold text-orange-400 tabular-nums">
                    −{ev.amount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-white/35">
                    from {ev.price.toLocaleString()} $BONGA
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-center text-xs text-white/35 pb-4">
        Burn rate: {Math.round(SHOP_BURN_RATE * 100)}% · Tracked locally + live forge counter ·{' '}
        <Link href="/treasury" className="text-orange-300/70 hover:text-orange-200 underline">
          Treasury
        </Link>
      </p>

    </div>
  );
}