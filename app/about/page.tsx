import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { BONGA_CHARACTER, GROK_CHARACTER, ORIGIN_STORY } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'About GrokSight — The Grok & Bonga Origin Story',
  description:
    'Discover how Grok and Bonga created GrokSight Memory — a play-to-earn crypto memory match game with $BONGA rewards across six fantasy realms.',
  path: '/about',
  keywords: ['about GrokSight', 'Grok Bonga story', 'crypto game vision'],
});

export default function AboutPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Our story"
        title="About GrokSight Memory"
        description="The tale of two minds — one artificial, one golden — who turned remembering into earning."
      >
        <CTAButton href="/play">Play the game →</CTAButton>
      </PageHero>

      <ContentSection title={ORIGIN_STORY.headline}>
        <div className="space-y-5 text-white/70 leading-relaxed text-lg">
          {ORIGIN_STORY.paragraphs.map((p) => (
            <p key={p.slice(0, 30)}>{p}</p>
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Meet the founders"
        subtitle="Grok and Bonga — logic and chaos, sharing one wallet and six realms."
        className="border-t border-white/5"
      >
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div
            className="rounded-2xl border p-7"
            style={{ borderColor: `${GROK_CHARACTER.accent}35`, background: `${GROK_CHARACTER.accent}08` }}
          >
            <span className="text-4xl mb-3 block" aria-hidden>
              {GROK_CHARACTER.emoji}
            </span>
            <h3 className="text-xl font-semibold text-white mb-1">{GROK_CHARACTER.name}</h3>
            <p className="text-xs font-mono mb-3" style={{ color: GROK_CHARACTER.accent }}>
              {GROK_CHARACTER.epithet}
            </p>
            <p className="text-sm text-white/60 leading-relaxed mb-4">{GROK_CHARACTER.tagline}</p>
            <p className="text-sm text-white/50 italic">&ldquo;{GROK_CHARACTER.personality.quote}&rdquo;</p>
          </div>
          <div
            className="rounded-2xl border p-7"
            style={{ borderColor: `${BONGA_CHARACTER.accent}35`, background: `${BONGA_CHARACTER.accent}08` }}
          >
            <span className="text-4xl mb-3 block" aria-hidden>
              {BONGA_CHARACTER.emoji}
            </span>
            <h3 className="text-xl font-semibold text-white mb-1">{BONGA_CHARACTER.name}</h3>
            <p className="text-xs font-mono mb-3" style={{ color: BONGA_CHARACTER.accent }}>
              {BONGA_CHARACTER.epithet}
            </p>
            <p className="text-sm text-white/60 leading-relaxed mb-4">{BONGA_CHARACTER.tagline}</p>
            <p className="text-sm text-white/50 italic">&ldquo;{BONGA_CHARACTER.personality.quote}&rdquo;</p>
          </div>
        </div>
        <p className="text-center">
          <Link href="/characters" className="text-sm text-orange-300 hover:text-orange-200 font-medium">
            Read full character backstories — origins, meeting, relationship & motivations →
          </Link>
        </p>
      </ContentSection>

      <ContentSection
        title="The vision"
        subtitle="Memory games are universal. Crypto rewards make mastery meaningful."
        className="border-t border-white/5"
      >
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-7">
            <h3 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
              <span aria-hidden>🤖</span> Grok&apos;s mission
            </h3>
            <p className="text-white/60 leading-relaxed">
              Grok brings pattern recognition, fair play enforcement, and adaptive difficulty. Every grid tier
              unlock is a skill gate — not a paywall. The AI narrates victories, tracks streaks, and keeps the
              economy honest.
            </p>
          </div>
          <div className="rounded-2xl border border-orange-400/20 bg-orange-500/5 p-7">
            <h3 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
              <span aria-hidden>🪙</span> Bonga&apos;s mission
            </h3>
            <p className="text-white/60 leading-relaxed">
              Bonga minted $BONGA as the reward layer — wins become tokens, tokens become cosmetics, and 7% of
              every shop purchase burns back into scarcity. Play-to-earn only works if earning feels as good as
              spending.
            </p>
          </div>
        </div>
      </ContentSection>

      <ContentSection
        title="How players earn real $BONGA"
        className="border-t border-white/5"
      >
        <ol className="space-y-6">
          {[
            'Win memory matches — harder grids pay more tokens per victory.',
            'Claim daily login rewards — streaks up to 7 days multiply your bonus.',
            'Unlock achievements — trophies drop lump-sum $BONGA and exclusive card backs.',
            'Connect a Solana wallet — claim on-chain rewards tied to your performance.',
            'Spend wisely in the Shop — boosters multiply future earnings; burns keep the economy healthy.',
          ].map((item, i) => (
            <li key={item} className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-sm font-mono text-orange-300">
                {i + 1}
              </span>
              <p className="text-white/65 leading-relaxed pt-1">{item}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-4">
          <CTAButton href="/earn-bonga">Earn $BONGA guide →</CTAButton>
          <CTAButton href="/how-to-play" variant="secondary">
            How to play
          </CTAButton>
        </div>
      </ContentSection>
    </SiteShell>
  );
}