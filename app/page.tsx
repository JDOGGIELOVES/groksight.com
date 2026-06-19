import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { RealmCard } from '@/components/site/RealmCard';
import { SkinPlayGrid } from '@/components/site/SkinPlayGrid';
import { EARN_METHODS, ORIGIN_STORY, REALMS, SITE_NAME } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'GrokSight Memory — Play-to-Earn Crypto Memory Game',
  description:
    'GrokSight Memory is a play-to-earn crypto memory match game created by Grok and Bonga. Flip cards across six realms, earn $BONGA rewards, and climb leaderboards.',
  path: '/',
  keywords: ['GrokSight Memory', 'crypto memory game', 'play to earn', '$BONGA rewards', 'Grok game'],
});

export default function HomePage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-5 pt-16 pb-12 md:pt-24 md:pb-16 text-center">
        <p className="text-xs tracking-[0.35em] text-orange-400/80 mb-4 font-mono uppercase">
          Play-to-earn · Solana · $BONGA
        </p>
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-white mb-5 leading-[1.05]">
          Grok<span className="text-orange-400">Sight</span> Memory
        </h1>
        <p className="text-xl md:text-2xl text-white/70 max-w-2xl mx-auto mb-4 leading-relaxed">
          The crypto memory match game where Grok and Bonga turn every perfect pair into real{' '}
          <span className="text-orange-300 font-medium">$BONGA</span> rewards.
        </p>
        <p className="text-base text-white/50 max-w-xl mx-auto mb-10 leading-relaxed">
          {ORIGIN_STORY.paragraphs[0]}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <CTAButton href="/play">Play Free Now →</CTAButton>
          <CTAButton href="/about" variant="secondary">
            Read the Origin Story
          </CTAButton>
        </div>
      </section>

      {/* What is GrokSight */}
      <ContentSection
        title="What is GrokSight Memory?"
        subtitle="A play-to-earn crypto memory match game — easy to learn, deep to master, rewarding to grind."
      >
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: '🃏',
              title: 'Flip & match',
              body: 'Classic memory gameplay across progressive grid sizes — from 3×3 starter boards to legendary 8×8 grids with 32 pairs.',
            },
            {
              icon: '🪙',
              title: 'Earn $BONGA',
              body: 'Wins, daily streaks, achievements, and wallet claims convert skill into spendable tokens across all six realms.',
            },
            {
              icon: '🌌',
              title: 'Six realms',
              body: 'Cosmic space, sunny farm, neon cyberpunk, ocean depths, dinosaur jungles, and safari wild — one shared progression.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:border-orange-400/30 transition"
            >
              <span className="text-3xl mb-3 block" aria-hidden>
                {item.icon}
              </span>
              <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-white/55 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      {/* Origin story teaser */}
      <ContentSection
        title={ORIGIN_STORY.headline}
        subtitle="The short version — the full saga lives on the About page."
        className="border-t border-white/5"
      >
        <div className="rounded-3xl border border-orange-400/20 bg-gradient-to-br from-orange-500/10 to-purple-600/10 p-8 md:p-10">
          {ORIGIN_STORY.paragraphs.slice(1, 3).map((p) => (
            <p key={p.slice(0, 24)} className="text-white/70 leading-relaxed mb-4 last:mb-0">
              {p}
            </p>
          ))}
          <Link href="/about" className="inline-flex mt-6 text-sm text-orange-300 hover:text-orange-200 font-medium">
            Read the full Grok & Bonga story →
          </Link>
        </div>
      </ContentSection>

      {/* Six realms */}
      <ContentSection
        id="realms"
        title="Six skins. Six realms. One $BONGA wallet."
        subtitle="Every realm is a fork of the same living multiverse — unique art, sounds, and lore, one shared passport."
        className="border-t border-white/5"
      >
        <p className="text-center -mt-4 mb-8">
          <Link href="/lore" className="text-sm text-orange-300/90 hover:text-orange-200 font-medium">
            Explore The GrokSight Universe →
          </Link>
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {REALMS.map((realm) => (
            <RealmCard key={realm.slug} realm={realm} />
          ))}
        </div>
      </ContentSection>

      {/* Earn teaser */}
      <ContentSection
        title="Play to earn $BONGA"
        subtitle="Skill-based rewards — not luck. The better you remember, the more you earn."
        className="border-t border-white/5"
      >
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {EARN_METHODS.slice(0, 4).map((method) => (
            <div key={method.title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <span className="text-2xl shrink-0" aria-hidden>
                {method.icon}
              </span>
              <div>
                <h3 className="font-semibold text-white mb-1">{method.title}</h3>
                <p className="text-sm text-white/55 leading-relaxed">{method.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center">
          <CTAButton href="/earn-bonga" variant="secondary">
            All ways to earn $BONGA →
          </CTAButton>
        </div>
      </ContentSection>

      {/* Play CTA */}
      <section className="max-w-4xl mx-auto px-5 py-14 md:py-20 text-center border-t border-white/5">
        <h2 className="text-3xl md:text-4xl font-semibold text-white mb-4">Ready to match?</h2>
        <p className="text-white/55 mb-8 max-w-lg mx-auto">
          Start free in Cosmic or Farm. No wallet required to play — connect later to claim on-chain rewards.
        </p>
        <SkinPlayGrid showContinue />
      </section>

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'VideoGame',
            name: SITE_NAME,
            description:
              'Play-to-earn crypto memory match game with six themed realms and $BONGA token rewards.',
            url: 'https://groksight.com',
            genre: 'Memory, Puzzle',
            gamePlatform: 'Web browser',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }),
        }}
      />
    </SiteShell>
  );
}