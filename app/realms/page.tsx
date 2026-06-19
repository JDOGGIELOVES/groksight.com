import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { RealmCard } from '@/components/site/RealmCard';
import { REALMS } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'Six Realms — GrokSight Memory Skins & Lore',
  description:
    'Explore all six GrokSight Memory realms: Cosmic, Farm, Cyberpunk, Ocean, Dino, and Safari. Wild fantasy lore tying Grok and Bonga together.',
  path: '/realms',
  keywords: ['GrokSight skins', 'game realms', 'memory game themes'],
});

export default function RealmsIndexPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="World guide"
        title="The six realms"
        description="Every skin is a universe. Grok and Bonga built each one from scratch — here's the lore behind the boards."
      />
      <section className="max-w-6xl mx-auto px-5 pb-20">
        <p className="text-center text-sm text-white/50 mb-10 max-w-xl mx-auto">
          These six realms are forks of one universe — connected by the Starlink Lattice and $BONGA Current.{' '}
          <Link href="/lore" className="text-orange-300/90 hover:text-orange-200">
            Read The GrokSight Universe →
          </Link>
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {REALMS.map((realm) => (
            <RealmCard key={realm.slug} realm={realm} />
          ))}
        </div>
      </section>
    </SiteShell>
  );
}