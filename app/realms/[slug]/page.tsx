import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import {
  LoreCharacterCard,
  LoreEventItem,
  LoreGameplayList,
  LoreLocationCard,
  LoreParagraphs,
} from '@/components/site/LoreBlocks';
import { REALM_BY_SLUG, REALMS, type RealmSlug } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return REALMS.map((realm) => ({ slug: realm.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const realm = REALM_BY_SLUG[slug as RealmSlug];
  if (!realm) return {};

  return pageMetadata({
    title: realm.metaTitle,
    description: realm.metaDescription,
    path: `/realms/${slug}`,
    keywords: realm.keywords,
  });
}

export default async function RealmLorePage({ params }: Props) {
  const { slug } = await params;
  const realm = REALM_BY_SLUG[slug as RealmSlug];
  if (!realm) notFound();

  const { lore } = realm;

  return (
    <SiteShell>
      <section className="max-w-4xl mx-auto px-5 pt-14 pb-8 md:pt-20 text-center">
        <p className="text-xs tracking-[0.35em] font-mono uppercase mb-4" style={{ color: realm.accent }}>
          Realm lore
        </p>
        <span className="text-6xl mb-4 block" aria-hidden>
          {realm.emoji}
        </span>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">
          {realm.name}
        </h1>
        <p className="text-lg text-white/60 font-mono mb-6">{realm.tagline}</p>
        <p className="text-xl text-white/75 max-w-2xl mx-auto leading-relaxed italic">
          &ldquo;{lore.intro}&rdquo;
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <CTAButton href={realm.playHref}>Play {realm.shortName} →</CTAButton>
          <CTAButton href="/lore" variant="secondary">
            The universe
          </CTAButton>
          <CTAButton href="/realms" variant="secondary">
            All realms
          </CTAButton>
        </div>
      </section>

      <ContentSection title="The backstory">
        <LoreParagraphs paragraphs={lore.backstory} />
      </ContentSection>

      <ContentSection
        title="How Grok & Bonga found this realm"
        subtitle="The discovery — or creation — that brought this world into GrokSight Memory."
        className="border-t border-white/5"
      >
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-7 md:p-9">
          <LoreParagraphs paragraphs={lore.discovery} />
        </div>
      </ContentSection>

      <ContentSection
        title="Key locations"
        subtitle="Places every player walks through — even if they only see them as backgrounds and boards."
        className="border-t border-white/5"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          {lore.locations.map((loc) => (
            <LoreLocationCard
              key={loc.name}
              name={loc.name}
              description={loc.description}
              accent={realm.accent}
            />
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Notable characters"
        className="border-t border-white/5"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          {lore.characters.map((char) => (
            <LoreCharacterCard
              key={char.name}
              name={char.name}
              role={char.role}
              description={char.description}
            />
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Pivotal events"
        className="border-t border-white/5"
      >
        <div className="max-w-2xl">
          {lore.events.map((event) => (
            <LoreEventItem
              key={event.name}
              name={event.name}
              when={event.when}
              description={event.description}
              accent={realm.accent}
            />
          ))}
        </div>
      </ContentSection>

      <ContentSection title="Grok in this realm" className="border-t border-white/5">
        <p className="text-white/70 leading-relaxed text-lg">{lore.grokRole}</p>
      </ContentSection>

      <ContentSection title="Bonga in this realm" className="border-t border-white/5">
        <p className="text-white/70 leading-relaxed text-lg">{lore.bongaRole}</p>
      </ContentSection>

      <ContentSection
        title="How memory matching tells the story"
        subtitle="Every flip, streak, and grid unlock is part of the lore — not just the mechanics."
        className="border-t border-white/5"
      >
        <LoreGameplayList items={lore.gameplayTieIn} accent={realm.accent} />
        <div className="mt-10 flex justify-center">
          <CTAButton href={realm.playHref}>Experience it in {realm.shortName} →</CTAButton>
        </div>
      </ContentSection>

      <ContentSection title="Local legend" className="border-t border-white/5">
        <div
          className="rounded-2xl border p-7 md:p-8"
          style={{
            borderColor: `${realm.accent}40`,
            background: `linear-gradient(135deg, ${realm.accent}12, transparent)`,
          }}
        >
          <p className="text-white/70 leading-relaxed text-lg italic">{lore.legend}</p>
        </div>
      </ContentSection>

      <ContentSection title="Other realms" className="border-t border-white/5">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
          {REALMS.filter((r) => r.slug !== realm.slug).map((r) => (
            <Link
              key={r.slug}
              href={`/realms/${r.slug}`}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/25 transition text-sm text-white/70 hover:text-white"
            >
              {r.emoji} {r.shortName}
            </Link>
          ))}
        </div>
      </ContentSection>
    </SiteShell>
  );
}