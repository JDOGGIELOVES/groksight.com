export interface MemoryCardBase {
  id: number;
  value: string;
  flipped: boolean;
  matched: boolean;
}

export function expandThemePool<T extends { value: string }>(themes: T[], pairCount: number): T[] {
  const pool: T[] = [];
  for (let i = 0; i < pairCount; i++) {
    const base = themes[i % themes.length];
    const variant = Math.floor(i / themes.length);
    if (variant === 0) {
      pool.push(base);
    } else {
      pool.push({ ...base, value: `${base.value}~v${variant}` });
    }
  }
  return pool;
}

export function buildMemoryDeck<T extends { value: string }, C extends MemoryCardBase>(
  themes: T[],
  pairCount: number,
  toCard: (theme: T, id: number) => C
): C[] {
  const selected = expandThemePool(themes, pairCount);
  const cardPairs = selected.flatMap((theme, index) => [
    toCard(theme, index * 2),
    toCard(theme, index * 2 + 1),
  ]);

  for (let i = cardPairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
  }

  return cardPairs;
}