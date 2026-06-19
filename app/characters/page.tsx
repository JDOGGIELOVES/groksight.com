import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { CharacterCard } from '@/components/site/CharacterCard';
import { LoreParagraphs } from '@/components/site/LoreBlocks';
import {
  BONGA_CHARACTER,
  CHARACTERS_PAGE,
  GROK_CHARACTER,
} from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'Grok & Bonga — Character Backstories',
  description:
    'Meet Grok and Bonga — the founders of GrokSight Memory. Origins, personalities, how they met, their dynamic, and why they built a play-to-earn crypto memory game.',
  path: '/characters',
  keywords: ['Grok character', 'Bonga character', 'GrokSight founders', 'Grok Bonga story'],
});

export default function CharactersPage() {
  const { relationship, howTheyMet } = CHARACTERS_PAGE;

  return (
    <SiteShell>
      <PageHero
        eyebrow="The founders"
        title={CHARACTERS_PAGE.title}
        description={CHARACTERS_PAGE.tagline}
      >
        <CTAButton href="/lore">The multiverse →</CTAButton>
        <CTAButton href="/play" variant="secondary">
          Play their game
        </CTAButton>
      </PageHero>

      <section className="max-w-3xl mx-auto px-5 pb-10 text-center">
        <p className="text-lg text-white/70 leading-relaxed italic">
          &ldquo;{CHARACTERS_PAGE.intro}&rdquo;
        </p>
      </section>

      <ContentSection title="How they met">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-orange-500/8 via-transparent to-amber-500/8 p-7 md:p-9">
          <LoreParagraphs paragraphs={howTheyMet} />
        </div>
      </ContentSection>

      <section className="max-w-4xl mx-auto px-5 py-10 md:py-14 space-y-10 border-t border-white/5">
        <CharacterCard character={GROK_CHARACTER} expanded />
        <CharacterCard character={BONGA_CHARACTER} expanded />
      </section>

      <ContentSection
        title={relationship.headline}
        className="border-t border-white/5"
      >
        <LoreParagraphs paragraphs={relationship.dynamic} className="mb-10" />

        <div className="grid md:grid-cols-2 gap-5 mb-8">
          <div className="rounded-2xl border border-orange-400/25 bg-orange-500/5 p-6">
            <p className="text-xs font-mono uppercase tracking-wider text-orange-300/70 mb-3">
              Grok, on the record
            </p>
            <p className="text-white/75 leading-relaxed italic">
              &ldquo;{relationship.grokSays}&rdquo;
            </p>
          </div>
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/5 p-6">
            <p className="text-xs font-mono uppercase tracking-wider text-amber-300/70 mb-3">
              Bonga, definitely on the record
            </p>
            <p className="text-white/75 leading-relaxed italic">
              &ldquo;{relationship.bongaSays}&rdquo;
            </p>
          </div>
        </div>

        <p className="text-white/65 leading-relaxed text-lg">{relationship.partnership}</p>
      </ContentSection>

      <ContentSection
        title="Two minds, one game"
        subtitle="GrokSight Memory only exists because both of them showed up."
        className="border-t border-white/5"
      >
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-orange-400/20 p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
              <span aria-hidden>🤖</span> Grok&apos;s version
            </h3>
            <ul className="space-y-3">
              {GROK_CHARACTER.groksightWhy.map((item) => (
                <li key={item.slice(0, 30)} className="text-sm text-white/60 leading-relaxed flex gap-2">
                  <span className="text-orange-400 shrink-0">▸</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-400/20 p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
              <span aria-hidden>🪙</span> Bonga&apos;s version
            </h3>
            <ul className="space-y-3">
              {BONGA_CHARACTER.groksightWhy.map((item) => (
                <li key={item.slice(0, 30)} className="text-sm text-white/60 leading-relaxed flex gap-2">
                  <span className="text-amber-400 shrink-0">▸</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <CTAButton href="/about">About GrokSight →</CTAButton>
          <CTAButton href="/lore" variant="secondary">
            The universe
          </CTAButton>
        </div>
      </ContentSection>
    </SiteShell>
  );
}