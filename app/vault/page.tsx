import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { VaultDashboard } from '@/components/vault/VaultDashboard';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'Your Vault — $BONGA Withdrawal Gate',
  description:
    'Track your GrokSight vault balance. On-chain $BONGA claims unlock at 5,000 vault $BONGA. You pay Solana fees — treasury never funds new wallets.',
  path: '/vault',
  keywords: ['vault', '$BONGA', 'claim', 'wallet', 'GrokSight'],
});

export default function VaultPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Your earnings"
        title="Vault"
        description="Earn $BONGA by playing. Stack 5,000+ in your vault, then withdraw on-chain with your wallet. You pay every Solana fee."
      />
      <section className="max-w-6xl mx-auto px-5 pb-16">
        <VaultDashboard />
      </section>
    </SiteShell>
  );
}