import Link from 'next/link';
import type { RealmDef } from '@/lib/site/content';

interface RealmCardProps {
  realm: RealmDef;
  showLoreLink?: boolean;
}

export function RealmCard({ realm, showLoreLink = true }: RealmCardProps) {
  return (
    <article
      className={`group rounded-3xl border border-white/15 bg-gradient-to-br ${realm.gradient} backdrop-blur-sm p-6 transition-all duration-300 ${realm.borderHover} hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/30`}
    >
      <div className="flex items-start justify-between mb-4">
        <span className="text-4xl" aria-hidden>
          {realm.emoji}
        </span>
        <span className="text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/10 text-white/70 border border-white/10">
          {realm.badge}
        </span>
      </div>
      <h3 className="text-xl font-semibold text-white mb-1">{realm.name}</h3>
      <p className="text-sm font-mono mb-3" style={{ color: realm.accent }}>
        {realm.tagline}
      </p>
      <p className="text-sm text-white/60 leading-relaxed mb-5 line-clamp-3">{realm.lore.intro}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href={realm.playHref}
          className="text-sm font-medium text-white group-hover:gap-3 inline-flex items-center gap-2 transition-all"
        >
          Play now <span aria-hidden>→</span>
        </Link>
        {showLoreLink && (
          <Link
            href={`/realms/${realm.slug}`}
            className="text-sm text-white/45 hover:text-white/70 transition"
          >
            Read lore
          </Link>
        )}
      </div>
    </article>
  );
}