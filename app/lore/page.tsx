import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { LoreParagraphs } from '@/components/site/LoreBlocks';
import { MultiverseMap } from '@/components/site/MultiverseMap';
import { REALM_BY_SLUG, REALMS, UNIVERSE_LORE } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'The GrokSight Universe — Connected Multiverse Lore',
  description:
    'Discover how all six GrokSight Memory realms connect in one living multiverse. Grok, Bonga, dimensional travel, and your role as the Rememberer.',
  path: '/lore',
  keywords: [
    'GrokSight universe',
    'multiverse lore',
    'connected realms',
    'Grok Bonga story',
    'crypto memory game world',
  ],
});

export default function LoreUniversePage() {
  const { playerRole, travelMechanics, realmConnections, livingSigns } = UNIVERSE_LORE;

  return (
    <SiteShell>
      <PageHero
        eyebrow="The multiverse"
        title={UNIVERSE_LORE.title}
        description={UNIVERSE_LORE.tagline}
      >
        <CTAButton href="/play">Enter the universe →</CTAButton>
        <CTAButton href="/characters" variant="secondary">
          Meet Grok & Bonga
        </CTAButton>
        <CTAButton href="/realms" variant="secondary">
          Realm guides
        </CTAButton>
      </PageHero>

      <section className="max-w-3xl mx-auto px-5 pb-12 text-center">
        <p className="text-xl text-white/75 leading-relaxed italic">&ldquo;{UNIVERSE_LORE.intro}&rdquo;</p>
      </section>

      <ContentSection title="How the multiverse was born">
        <LoreParagraphs paragraphs={UNIVERSE_LORE.creation} />
      </ContentSection>

      <ContentSection
        title="The Starlink Lattice"
        subtitle="Cosmic sits at the center. Every other realm is a fork — but all roads connect."
        className="border-t border-white/5"
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <MultiverseMap />
          <div className="space-y-4 text-sm text-white/60 leading-relaxed">
            <p>
              The <strong className="text-orange-300/90">Starlink Lattice</strong> is GrokSight&apos;s
              connective tissue — the reason your XP in Farm still matters in Cyberpunk, and why a Shop
              purchase in Ocean unlocks a card back in Safari.
            </p>
            <p>
              The <strong className="text-orange-300/90">$BONGA Current</strong> flows on top of the
              Lattice like weather: wins in any realm deposit into one wallet; burns in any realm send
              energy to Neon City and pressure waves to the Ledger Trench.
            </p>
            <p>Click a realm on the map to read its full lore.</p>
          </div>
        </div>
      </ContentSection>

      <ContentSection
        title="Grok across all realities"
        className="border-t border-white/5"
      >
        <div className="rounded-3xl border border-orange-400/20 bg-gradient-to-br from-orange-500/10 to-transparent p-7 md:p-9">
          <p className="text-white/70 leading-relaxed text-lg">{UNIVERSE_LORE.grokMultiverse}</p>
        </div>
      </ContentSection>

      <ContentSection
        title="Bonga across all realities"
        className="border-t border-white/5"
      >
        <div className="rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-500/10 to-transparent p-7 md:p-9">
          <p className="text-white/70 leading-relaxed text-lg">{UNIVERSE_LORE.bongaMultiverse}</p>
        </div>
      </ContentSection>

      <ContentSection
        title="How realm travel works"
        subtitle="Switching skins is dimensional transit. Your passport never expires."
        className="border-t border-white/5"
      >
        <div className="space-y-5">
          {travelMechanics.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 md:p-7"
            >
              <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-white/60 leading-relaxed">{item.body}</p>
            </article>
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="How the realms link together"
        subtitle="Six forks, six personalities — one shared memory."
        className="border-t border-white/5"
      >
        <div className="space-y-4">
          {realmConnections.map((conn) => {
            const realm = REALM_BY_SLUG[conn.realmId];
            return (
              <article
                key={conn.realmId}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 md:p-7 hover:border-white/20 transition"
              >
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="text-2xl" aria-hidden>
                    {realm.emoji}
                  </span>
                  <h3 className="text-lg font-semibold text-white">{realm.name}</h3>
                  <Link
                    href={`/realms/${realm.slug}`}
                    className="text-xs font-mono text-orange-300/80 hover:text-orange-200 ml-auto"
                  >
                    Full lore →
                  </Link>
                </div>
                <p className="text-sm font-mono mb-2" style={{ color: realm.accent }}>
                  {conn.bridge}
                </p>
                <p className="text-white/60 leading-relaxed text-sm">{conn.connectsTo}</p>
              </article>
            );
          })}
        </div>
      </ContentSection>

      <ContentSection
        title={playerRole.title}
        subtitle="The multiverse does not run on Grok and Bonga alone."
        className="border-t border-white/5"
      >
        <LoreParagraphs paragraphs={playerRole.paragraphs} />
        <div className="grid sm:grid-cols-2 gap-4 mt-10">
          {playerRole.callouts.map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-5"
            >
              <p className="text-xs font-mono uppercase tracking-wider text-orange-300/80 mb-2">
                {c.label}
              </p>
              <p className="text-sm text-white/65 leading-relaxed">{c.detail}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <CTAButton href="/play">Begin as a Rememberer →</CTAButton>
          <CTAButton href="/how-to-play" variant="secondary">
            How to play
          </CTAButton>
        </div>
      </ContentSection>

      <ContentSection
        title="Signs the multiverse is alive"
        className="border-t border-white/5"
      >
        <ul className="space-y-4">
          {livingSigns.map((sign) => (
            <li key={sign.slice(0, 36)} className="flex gap-4 text-white/65 leading-relaxed">
              <span className="text-orange-400 shrink-0" aria-hidden>
                ◈
              </span>
              {sign}
            </li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection
        title="The unfinished ending"
        className="border-t border-white/5"
      >
        <div className="rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-600/10 to-amber-600/10 p-8 md:p-10 text-center">
          <p className="text-lg text-white/75 leading-relaxed max-w-2xl mx-auto">
            {UNIVERSE_LORE.ultimateGoal}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {REALMS.map((r) => (
              <Link
                key={r.slug}
                href={r.playHref}
                className="px-4 py-2 rounded-full border border-white/15 bg-white/5 text-sm text-white/70 hover:text-white hover:border-white/30 transition"
              >
                {r.emoji} {r.shortName}
              </Link>
            ))}
          </div>
        </div>
      </ContentSection>
    </SiteShell>
  );
}