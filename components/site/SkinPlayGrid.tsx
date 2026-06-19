'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useGamification } from '@/context/GamificationContext';
import { SHOP_BY_ID } from '@/lib/gamification';
import { REALMS } from '@/lib/site/content';

const SKIN_KEY = 'gs-preferred-skin';

const THEME_SHOP_IDS: Record<string, string> = {
  cyberpunk: 'theme-cyberpunk',
  ocean: 'theme-ocean',
  dino: 'theme-dino',
  safari: 'theme-safari',
};

export function SkinPlayGrid({ showContinue = true }: { showContinue?: boolean }) {
  const { isThemeUnlocked } = useGamification();
  const [lastSkin, setLastSkin] = useState<string | null>(null);

  useEffect(() => {
    setLastSkin(localStorage.getItem(SKIN_KEY));
  }, []);

  const rememberSkin = (id: string) => {
    localStorage.setItem(SKIN_KEY, id);
  };

  const continueRealm = REALMS.find((r) => r.id === lastSkin);

  return (
    <div>
      {showContinue && continueRealm && (
        <div className="mb-8 flex justify-center">
          <Link
            href={continueRealm.playHref}
            onClick={() => rememberSkin(continueRealm.id)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-sm text-white/90 hover:bg-white/15 transition"
          >
            Continue with {continueRealm.emoji} {continueRealm.shortName}
          </Link>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
        {REALMS.map((realm) => {
          const locked = !isThemeUnlocked(realm.id);
          const shopId = THEME_SHOP_IDS[realm.id];
          const price = shopId ? SHOP_BY_ID[shopId]?.price : 0;

          return (
            <Link
              key={realm.id}
              href={locked ? '#' : realm.playHref}
              onClick={(e) => {
                if (locked) {
                  e.preventDefault();
                  toast.info('Unlock in $BONGA Shop', {
                    description: price
                      ? `${realm.name} — ${price.toLocaleString()} $BONGA in any skin's Shop tab.`
                      : 'Earn $BONGA by playing, then unlock in the Shop.',
                    duration: 5000,
                  });
                  return;
                }
                rememberSkin(realm.id);
              }}
              className={`group block rounded-3xl border border-white/15 bg-gradient-to-br ${realm.gradient} backdrop-blur-sm p-6 transition-all duration-300 ${realm.borderHover} ${locked ? 'opacity-65' : 'hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/30'} relative`}
            >
              {locked && (
                <span className="absolute top-4 right-4 text-[10px] font-mono px-2.5 py-1 rounded-full bg-black/50 border border-white/15 text-white/75">
                  🔒 {price ? `${price.toLocaleString()} $BONGA` : 'SHOP'}
                </span>
              )}
              <div className="flex items-start justify-between mb-4">
                <span className="text-4xl">{realm.emoji}</span>
                <span className="text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/10 text-white/70 border border-white/10">
                  {realm.badge}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-1">{realm.name}</h3>
              <p className="text-sm font-mono mb-3" style={{ color: realm.accent }}>
                {realm.tagline}
              </p>
              <p className="text-sm text-white/60 leading-relaxed mb-4 line-clamp-2">{realm.lore.intro}</p>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-white group-hover:gap-3 transition-all">
                Play {realm.shortName}
                <span aria-hidden>→</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}