import { BurnedBongaDashboard } from '@/components/burn/BurnedBongaDashboard';
import { BurnPageShell } from '@/components/burn/BurnPageShell';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'Burned $BONGA — The Eternal Forge',
  description:
    'Track $BONGA burned through GrokSight Shop purchases. 7% of every buy goes up in flames — climb flame tiers and watch the forge grow.',
  path: '/burned-bonga',
  keywords: ['$BONGA burn', 'token burn', 'deflationary', 'GrokSight shop', 'forge'],
});

export default function BurnedBongaPage() {
  return (
    <BurnPageShell flameIntensity={1.2}>
      <section className="max-w-6xl mx-auto px-5 pt-10 pb-16">
        <header className="text-center mb-10 relative z-10">
          <p className="text-xs tracking-[0.4em] text-orange-400/90 uppercase mb-3">Deflationary fire</p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white burn-title-glow">
            Burned $BONGA
          </h1>
          <p className="mt-4 text-white/60 max-w-xl mx-auto leading-relaxed">
            Every Shop purchase feeds the eternal forge. Watch your flames rise, track what you&apos;ve
            destroyed, and keep the multiverse scarce.
          </p>
        </header>
        <BurnedBongaDashboard />
      </section>
    </BurnPageShell>
  );
}