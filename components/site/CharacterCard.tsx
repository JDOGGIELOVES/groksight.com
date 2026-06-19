import type { CharacterProfile } from '@/lib/site/content';

interface CharacterCardProps {
  character: CharacterProfile;
  expanded?: boolean;
}

export function CharacterCard({ character, expanded = false }: CharacterCardProps) {
  const { personality } = character;

  return (
    <article
      className="rounded-3xl border overflow-hidden"
      style={{ borderColor: `${character.accent}35` }}
    >
      <header
        className="px-7 py-8 md:px-9 md:py-10"
        style={{
          background: `linear-gradient(135deg, ${character.accent}18, transparent)`,
        }}
      >
        <span className="text-5xl mb-4 block" aria-hidden>
          {character.emoji}
        </span>
        <h2 className="text-3xl font-semibold text-white mb-1">{character.name}</h2>
        <p className="text-sm font-mono mb-3" style={{ color: character.accent }}>
          {character.epithet}
        </p>
        <p className="text-white/65 leading-relaxed">{character.tagline}</p>
      </header>

      <div className="px-7 py-6 md:px-9 border-t border-white/10 bg-white/[0.02]">
        <blockquote
          className="text-lg italic leading-relaxed pl-4 border-l-2"
          style={{ borderColor: character.accent, color: 'rgba(255,255,255,0.8)' }}
        >
          &ldquo;{personality.quote}&rdquo;
        </blockquote>
        <p className="text-xs font-mono text-white/40 mt-3 uppercase tracking-wider">
          Voice: {personality.voice}
        </p>
      </div>

      {expanded && (
        <div className="px-7 py-6 md:px-9 space-y-8 border-t border-white/10">
          <section>
            <h3 className="text-sm font-mono uppercase tracking-widest text-white/40 mb-4">Origin</h3>
            <div className="space-y-4">
              {character.origin.map((p) => (
                <p key={p.slice(0, 36)} className="text-white/65 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-mono uppercase tracking-widest text-white/40 mb-4">Personality</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {personality.traits.map((trait) => (
                <div
                  key={trait.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="font-semibold text-white text-sm mb-1">{trait.label}</p>
                  <p className="text-xs text-white/55 leading-relaxed">{trait.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-mono uppercase tracking-widest text-white/40 mb-4">Motivations</h3>
            <ul className="space-y-2">
              {character.motivations.map((m) => (
                <li key={m.slice(0, 30)} className="flex gap-3 text-sm text-white/60 leading-relaxed">
                  <span style={{ color: character.accent }} aria-hidden>
                    →
                  </span>
                  {m}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-mono uppercase tracking-widest text-white/40 mb-4">
              Why GrokSight exists — according to {character.name}
            </h3>
            <div className="space-y-4">
              {character.groksightWhy.map((p) => (
                <p key={p.slice(0, 36)} className="text-white/65 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </section>
        </div>
      )}
    </article>
  );
}