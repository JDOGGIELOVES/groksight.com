interface LoreParagraphsProps {
  paragraphs: string[];
  className?: string;
}

export function LoreParagraphs({ paragraphs, className = '' }: LoreParagraphsProps) {
  return (
    <div className={`space-y-5 ${className}`}>
      {paragraphs.map((p) => (
        <p key={p.slice(0, 40)} className="text-white/70 leading-relaxed text-lg">
          {p}
        </p>
      ))}
    </div>
  );
}

interface LoreLocationCardProps {
  name: string;
  description: string;
  accent?: string;
}

export function LoreLocationCard({ name, description, accent }: LoreLocationCardProps) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:border-white/20 transition">
      <h3 className="font-semibold text-white mb-2" style={accent ? { color: accent } : undefined}>
        {name}
      </h3>
      <p className="text-sm text-white/60 leading-relaxed">{description}</p>
    </article>
  );
}

interface LoreCharacterCardProps {
  name: string;
  role: string;
  description: string;
}

export function LoreCharacterCard({ name, role, description }: LoreCharacterCardProps) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex flex-wrap items-baseline gap-2 mb-2">
        <h3 className="font-semibold text-white">{name}</h3>
        <span className="text-xs font-mono text-white/40 uppercase tracking-wider">{role}</span>
      </div>
      <p className="text-sm text-white/60 leading-relaxed">{description}</p>
    </article>
  );
}

interface LoreEventItemProps {
  name: string;
  when: string;
  description: string;
  accent?: string;
}

export function LoreEventItem({ name, when, description, accent = '#ff6b00' }: LoreEventItemProps) {
  return (
    <article className="relative pl-6 pb-8 last:pb-0 border-l border-white/10 ml-2">
      <span
        className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full"
        style={{ backgroundColor: accent }}
        aria-hidden
      />
      <p className="text-xs font-mono text-white/40 uppercase tracking-wider mb-1">{when}</p>
      <h3 className="font-semibold text-white mb-2">{name}</h3>
      <p className="text-sm text-white/60 leading-relaxed">{description}</p>
    </article>
  );
}

interface LoreGameplayListProps {
  items: string[];
  accent?: string;
}

export function LoreGameplayList({ items, accent = '#ff6b00' }: LoreGameplayListProps) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.slice(0, 40)} className="flex gap-4">
          <span className="shrink-0 w-1.5 h-1.5 rounded-full mt-2.5" style={{ backgroundColor: accent }} aria-hidden />
          <p className="text-white/65 leading-relaxed">{item}</p>
        </li>
      ))}
    </ul>
  );
}