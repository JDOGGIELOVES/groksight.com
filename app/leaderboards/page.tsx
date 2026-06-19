import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { ACHIEVEMENTS } from '@/lib/gamification/achievements';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'Leaderboards & Achievements — GrokSight Memory',
  description:
    'Climb GrokSight Memory leaderboards, unlock trophies, and earn $BONGA achievement rewards. Track wins, perfect games, and cross-realm mastery.',
  path: '/leaderboards',
  keywords: ['leaderboard', 'achievements', 'trophies', 'high scores', 'crypto game rankings'],
});

const LEADERBOARD_INFO = [
  {
    title: 'Per-realm high scores',
    body: 'Every skin tracks your best score and fewest moves. Beat your personal best to climb the local leaderboard shown on win screens and title pages.',
  },
  {
    title: 'Rank tiers',
    body: 'Finish with legendary, epic, great, or good ranks based on move efficiency. Legendary means you matched every pair with near-perfect memory.',
  },
  {
    title: 'Cross-skin progression',
    body: 'Total wins, XP level, and $BONGA balance are global. Leaderboard glory is per session — mastery is forever.',
  },
  {
    title: 'Share your score',
    body: 'Victory screens include share cards for posting your rank, score, and streak to social media. Flex the farm. Flex the void.',
  },
];

export default function LeaderboardsPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Compete & collect"
        title="Leaderboards & achievements"
        description="High scores prove your memory. Trophies prove your dedication. Both pay $BONGA."
      >
        <CTAButton href="/play">Climb the ranks →</CTAButton>
      </PageHero>

      <ContentSection title="How leaderboards work">
        <div className="grid md:grid-cols-2 gap-5">
          {LEADERBOARD_INFO.map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-white/60 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Achievement trophies"
        subtitle="Unlock milestones to earn bonus $BONGA, XP, and exclusive card backs."
        className="border-t border-white/5"
      >
        <div className="space-y-4">
          {ACHIEVEMENTS.map((achievement) => (
            <article
              key={achievement.id}
              className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
                achievement.hidden
                  ? 'border-white/5 bg-white/[0.02] opacity-70'
                  : 'border-white/10 bg-white/5'
              }`}
            >
              <span className="text-3xl shrink-0">{achievement.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-white">{achievement.title}</h3>
                  {achievement.hidden && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/50">
                      HIDDEN
                    </span>
                  )}
                </div>
                <p className="text-sm text-white/55 mt-1">{achievement.description}</p>
              </div>
              <div className="shrink-0 text-right">
                {achievement.reward.map((r) => {
                  if (r.type === 'bonga' && r.amount) {
                    return (
                      <p key="bonga" className="text-sm font-mono text-orange-300">
                        +{r.amount} $BONGA
                      </p>
                    );
                  }
                  if (r.type === 'xp' && r.amount) {
                    return (
                      <p key="xp" className="text-sm font-mono text-white/45">
                        +{r.amount} XP
                      </p>
                    );
                  }
                  if (r.type === 'card_back' && r.cardBackId) {
                    return (
                      <p key="card" className="text-sm font-mono text-purple-300/80">
                        Card back unlock
                      </p>
                    );
                  }
                  return null;
                })}
              </div>
            </article>
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Grind smarter"
        className="border-t border-white/5"
      >
        <ul className="space-y-3 text-white/65 leading-relaxed">
          <li>
            <strong className="text-white">All Themes Mastered</strong> — win once in every realm for 400
            $BONGA and a Holo card back.
          </li>
          <li>
            <strong className="text-white">Perfect in Every Skin</strong> — the ultimate flex: 1,000 $BONGA
            and a Legendary card back.
          </li>
          <li>
            <strong className="text-white">7 Day Streak</strong> — daily discipline pays 300 $BONGA and the
            Golden card back.
          </li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-4">
          <CTAButton href="/earn-bonga">How to earn $BONGA →</CTAButton>
          <CTAButton href="/how-to-play" variant="secondary">
            How to play
          </CTAButton>
        </div>
      </ContentSection>
    </SiteShell>
  );
}