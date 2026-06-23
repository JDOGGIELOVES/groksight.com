import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { SkinPlayGrid } from '@/components/site/SkinPlayGrid';
import { LANDING_2026, REALMS } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'GrokSight Memory — The Most Fun Multi-Theme Grok Game of 2026',
  description:
    'Six themed realms, Starship victory celebrations, real $BONGA rewards, and chill optional music. Play GrokSight Memory free at groksight.com.',
  path: '/grok-sight-memory-2026',
  keywords: [
    'GrokSight Memory',
    'Grok game 2026',
    'multi-theme memory game',
    '$BONGA rewards',
    'play to earn',
    'crypto memory game',
  ],
});

export default function GrokSightMemory2026Page() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="2026 · Play-to-earn"
        title={LANDING_2026.headline}
        description={LANDING_2026.intro}
      >
        <CTAButton href="/play">▶ Play GrokSight Memory</CTAButton>
      </PageHero>

      <ContentSection title="Why GrokSight Memory stands out">
        <ul className="space-y-4">
          {LANDING_2026.highlights.map((item) => (
            <li
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 md:p-6"
            >
              <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-white/60 leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection
        title="Six realms — one wallet"
        subtitle="Pick a skin and start matching. Progress and $BONGA travel with you."
        className="border-t border-white/5"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
          {REALMS.map((realm) => (
            <div
              key={realm.slug}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 flex items-center gap-3"
            >
              <span className="text-2xl" aria-hidden>
                {realm.emoji}
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{realm.shortName}</p>
                <p className="text-xs text-white/45">{realm.tagline}</p>
              </div>
            </div>
          ))}
        </div>
        <SkinPlayGrid />
      </ContentSection>

      <ContentSection
        title="How to play GrokSight Memory"
        className="border-t border-white/5"
      >
        <p className="text-white/70 text-lg leading-relaxed mb-6">{LANDING_2026.howToPlay}</p>
        <CTAButton href="/how-to-play" variant="secondary">
          Full beginner guide →
        </CTAButton>
      </ContentSection>

      <ContentSection
        title="Built for the Bonga community"
        className="border-t border-white/5"
      >
        <p className="text-white/70 text-lg leading-relaxed">{LANDING_2026.community}</p>
      </ContentSection>

      <ContentSection
        title="Play GrokSight Memory now"
        className="border-t border-white/5"
      >
        <ul className="space-y-3 mb-8">
          {LANDING_2026.perks.map((perk) => (
            <li key={perk} className="flex items-center gap-3 text-white/70">
              <span className="text-emerald-400 font-bold" aria-hidden>
                ✓
              </span>
              {perk}
            </li>
          ))}
        </ul>
        <CTAButton href="https://www.groksight.com/play">▶ Play at groksight.com</CTAButton>
      </ContentSection>

      <ContentSection
        title="Join the community"
        subtitle={LANDING_2026.socialCta}
        className="border-t border-white/5 pb-16"
      >
        <p className="text-sm text-white/40 font-mono">Made with Grok · groksight.com</p>
      </ContentSection>
    </SiteShell>
  );
}