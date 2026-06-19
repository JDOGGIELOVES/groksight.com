import { SiteShell } from '@/components/site/SiteShell';
import { PageHero } from '@/components/site/PageHero';
import { CTAButton } from '@/components/site/CTAButton';
import { ContentSection } from '@/components/site/ContentSection';
import { GRID_LEVELS } from '@/lib/gamification/gridProgression';
import { PLAY_STEPS } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/metadata';

export const metadata = pageMetadata({
  title: 'How to Play GrokSight Memory — Beginner Guide',
  description:
    'Learn how to play GrokSight Memory: flip cards, match pairs, unlock grid sizes, build streaks, and earn $BONGA in this crypto memory match game.',
  path: '/how-to-play',
  keywords: ['how to play', 'memory game rules', 'GrokSight tutorial'],
});

export default function HowToPlayPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Beginner guide"
        title="How to play GrokSight Memory"
        description="Flip cards. Match pairs. Clear the board. Earn $BONGA. That's the loop — here's everything else."
      >
        <CTAButton href="/play">Start your first game →</CTAButton>
      </PageHero>

      <ContentSection title="The basics in 5 steps">
        <ol className="space-y-6">
          {PLAY_STEPS.map((step) => (
            <li
              key={step.step}
              className="flex gap-5 rounded-2xl border border-white/10 bg-white/5 p-6 md:p-7"
            >
              <span className="shrink-0 w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-lg font-bold text-orange-300">
                {step.step}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-white/60 leading-relaxed">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </ContentSection>

      <ContentSection
        title="Progressive grid sizes"
        subtitle="Start small. Win to unlock bigger boards. Master 8×8 for maximum $BONGA payouts."
        className="border-t border-white/5"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-left text-white/45 font-mono text-xs uppercase tracking-wider">
                <th className="py-3 pr-4">Grid</th>
                <th className="py-3 pr-4">Pairs</th>
                <th className="py-3">Wins to unlock next</th>
              </tr>
            </thead>
            <tbody>
              {GRID_LEVELS.map((level) => (
                <tr key={level.id} className="border-b border-white/5 text-white/70">
                  <td className="py-3 pr-4 font-semibold text-white">{level.label}</td>
                  <td className="py-3 pr-4">{level.pairsLabel}</td>
                  <td className="py-3">
                    {level.winsToUnlockNext != null
                      ? `${level.winsToUnlockNext} wins`
                      : 'Maximum tier'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ContentSection>

      <ContentSection
        title="Tips for higher scores"
        className="border-t border-white/5"
      >
        <ul className="grid md:grid-cols-2 gap-4">
          {[
            'Memorize positions after the first flip — even mismatches teach you the board.',
            'Chain fast matches to build multiplier boosts mid-game.',
            'Aim for perfect games (minimum moves) for bonus $BONGA and XP.',
            'Claim daily rewards before grinding — streak bonuses stack with win earnings.',
            'Use Score Surge boosters before tackling 7×7 or 8×8 grids.',
            'Switch realms to complete cross-skin achievements for big trophy payouts.',
          ].map((tip) => (
            <li key={tip} className="flex gap-3 text-white/60 leading-relaxed">
              <span className="text-orange-400 shrink-0" aria-hidden>
                ✦
              </span>
              {tip}
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <CTAButton href="/play">Play now →</CTAButton>
        </div>
      </ContentSection>
    </SiteShell>
  );
}