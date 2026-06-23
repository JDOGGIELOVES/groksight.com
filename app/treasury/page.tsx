import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { TreasuryDashboard } from '@/components/treasury/TreasuryDashboard';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'Treasury — Live $BONGA & SOL Balances',
  description:
    'Real-time GrokSight treasury transparency. Live SOL and $BONGA balances, payout status, and on-chain claim security rules.',
  path: '/treasury',
  keywords: ['treasury', '$BONGA', 'Solana', 'transparency', 'GrokSight'],
});

export default function TreasuryPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Transparency"
        title="Treasury"
        description="Live on-chain balances for the shared GrokSight / Bonk Miner treasury. Payouts are gated, audited, and player-fee only."
      />
      <section className="max-w-6xl mx-auto px-5 pb-16">
        <TreasuryDashboard />
      </section>
    </SiteShell>
  );
}