import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { ACHIEVEMENTS } from '@/lib/gamification/achievements';
import { EARN_METHODS } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'How to Earn $BONGA — GrokSight Play-to-Earn Guide',
  description:
    'Every way to earn $BONGA in GrokSight Memory: game wins, daily streaks, achievements, boosters, level-ups, and Solana wallet claims.',
  path: '/earn-bonga',
  keywords: ['earn $BONGA', 'play to earn', 'crypto rewards', 'GrokSight tokens'],
});

export default function EarnBongaPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Play to earn"
        title="How to earn $BONGA"
        description="GrokSight Memory rewards skill, consistency, and curiosity. Here's every token faucet in the game."
      >
        <CTAButton href="/play">Start earning →</CTAButton>
      </PageHero>

      <ContentSection title="Earning methods">
        <div className="space-y-5">
          {EARN_METHODS.map((method) => (
            <article
              key={method.title}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 md:p-7"
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl shrink-0" aria-hidden>
                  {method.icon}
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">{method.title}</h3>
                  <p className="text-white/65 leading-relaxed mb-2">{method.body}</p>
                  <p className="text-sm font-mono text-orange-300/80">{method.detail}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Trophy rewards"
        subtitle="Achievements drop bonus $BONGA and exclusive cosmetics when you hit milestones."
        className="border-t border-white/5"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          {ACHIEVEMENTS.filter((a) => !a.hidden).map((achievement) => {
            const bongaReward = achievement.reward.find((r) => r.type === 'bonga');
            return (
              <div
                key={achievement.id}
                className="rounded-xl border border-white/10 bg-white/5 p-5 flex gap-4"
              >
                <span className="text-2xl shrink-0">{achievement.icon}</span>
                <div>
                  <h3 className="font-semibold text-white">{achievement.title}</h3>
                  <p className="text-sm text-white/50 mt-1">{achievement.description}</p>
                  {bongaReward && bongaReward.amount && (
                    <p className="text-sm font-mono text-orange-300 mt-2">
                      +{bongaReward.amount} $BONGA
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-sm text-white/40 mt-6 text-center">
          Hidden trophies exist for realm specialists. Keep playing to discover them.
        </p>
        <div className="mt-8 text-center">
          <CTAButton href="/leaderboards" variant="secondary">
            Leaderboards & achievements →
          </CTAButton>
        </div>
      </ContentSection>
    </SiteShell>
  );
}