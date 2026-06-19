import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import {
  SHOP_BURN_RATE,
  SHOP_CATALOG,
  SHOP_CATEGORIES,
  calcBurnAmount,
} from '@/lib/gamification/shop';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: '$BONGA Shop — Cosmetics, Boosters & NFTs',
  description:
    'Spend earned $BONGA in the GrokSight Shop on card backs, win animations, boosters, theme unlocks, and BONGA NFTs. 7% of every purchase is burned.',
  path: '/shop',
  keywords: ['$BONGA shop', 'crypto game shop', 'NFT cosmetics', 'token burn'],
});

export default function ShopPage() {
  const burnPct = Math.round(SHOP_BURN_RATE * 100);

  return (
    <SiteShell>
      <PageHero
        eyebrow="$BONGA economy"
        title="The $BONGA Shop"
        description="Spend tokens you earned by playing. Flex cosmetics, power up with boosters, collect BONGA NFTs — and fuel deflation with every purchase."
      >
        <CTAButton href="/play">Earn $BONGA by playing →</CTAButton>
      </PageHero>

      <ContentSection title="The burn mechanism">
        <div className="rounded-3xl border border-orange-400/25 bg-gradient-to-br from-orange-500/10 to-red-600/10 p-8 md:p-10">
          <div className="flex items-start gap-4 mb-4">
            <span className="text-4xl" aria-hidden>
              🔥
            </span>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">
                {burnPct}% of every purchase is burned
              </h3>
              <p className="text-white/65 leading-relaxed">
                When you buy from the in-game $BONGA Shop, {burnPct}% of the price is permanently removed
                from circulation. Bonga designed it that way — demand drives scarcity, scarcity rewards
                dedicated players. The rest funds your cosmetics, boosters, and collectibles.
              </p>
            </div>
          </div>
          <p className="text-sm font-mono text-orange-300/70">
            Example: a 1,000 $BONGA item burns {calcBurnAmount(1000).toLocaleString()} $BONGA forever.
          </p>
        </div>
      </ContentSection>

      {SHOP_CATEGORIES.map((category) => {
        const items = SHOP_CATALOG.filter((i) => i.category === category.id);
        return (
          <ContentSection
            key={category.id}
            title={`${category.icon} ${category.label}`}
            className="border-t border-white/5"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:border-white/20 transition"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-sm font-mono text-orange-300 shrink-0">
                      {item.price.toLocaleString()} $BONGA
                    </span>
                  </div>
                  <h3 className="font-semibold text-white mb-1">{item.name}</h3>
                  <p className="text-sm text-white/55 leading-relaxed">{item.description}</p>
                  <p className="text-xs font-mono text-white/35 mt-3">
                    Burns {calcBurnAmount(item.price).toLocaleString()} $BONGA
                  </p>
                </article>
              ))}
            </div>
          </ContentSection>
        );
      })}

      <ContentSection
        title="How to access the Shop"
        className="border-t border-white/5"
      >
        <p className="text-white/65 leading-relaxed mb-6">
          The $BONGA Shop lives inside every GrokSight realm. Open any skin, tap the Shop tab on the title
          screen, and browse with your earned balance. Purchases apply across all skins instantly — card backs,
          animations, and boosters follow you everywhere.
        </p>
        <CTAButton href="/play">Open a realm & shop →</CTAButton>
      </ContentSection>
    </SiteShell>
  );
}