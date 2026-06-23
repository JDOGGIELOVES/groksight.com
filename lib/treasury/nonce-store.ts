const usedNonces = new Map<string, number>();
const TTL_MS = 26 * 60 * 60 * 1000;

function prune(): void {
  const cutoff = Date.now() - TTL_MS;
  for (const [key, expires] of usedNonces) {
    if (expires < cutoff) usedNonces.delete(key);
  }
}

export function consumeNonce(wallet: string, nonce: string, date: string): boolean {
  if (!nonce || nonce.length < 8) return false;
  prune();
  const key = `${wallet}:${date}:${nonce}`;
  if (usedNonces.has(key)) return false;
  usedNonces.set(key, Date.now());
  return true;
}