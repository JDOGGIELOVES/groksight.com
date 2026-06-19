import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { SkinPlayGrid } from '@/components/site/SkinPlayGrid';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'Play GrokSight Memory — Choose Your Realm',
  description:
    'Pick a GrokSight Memory skin and start playing. Cosmic and Farm are free. Unlock Cyberpunk, Ocean, Dino, and Safari with $BONGA.',
  path: '/play',
  keywords: ['play GrokSight', 'memory game online', 'crypto game free'],
});

export default function PlayPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Start playing"
        title="Choose your realm"
        description="Six worlds, one progression system. Pick a skin, select your grid size, and start earning $BONGA."
      />
      <section className="max-w-6xl mx-auto px-5 pb-20">
        <SkinPlayGrid />
        <p className="text-center text-xs text-white/35 mt-12 font-mono tracking-widest">
          SWITCH SKINS ANYTIME IN-GAME · PROGRESS IS SHARED
        </p>
      </section>
    </SiteShell>
  );
}