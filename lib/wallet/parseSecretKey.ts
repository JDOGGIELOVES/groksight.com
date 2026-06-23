import bs58 from 'bs58';

/** Parse Solana secret key — JSON array, comma-separated, or base58 (Bonk Miner format). */
export function parseSecretKey(raw: string | undefined): Uint8Array | null {
  if (!raw?.trim()) return null;

  const cleaned = raw.trim().replace(/^["']|["']$/g, '').replace(/\s+/g, '');

  try {
    const parsed = JSON.parse(cleaned) as number[];
    if (Array.isArray(parsed) && parsed.length === 64) {
      return Uint8Array.from(parsed);
    }
  } catch {
    // not JSON
  }

  if (cleaned.includes(',')) {
    const nums = cleaned.split(',').map((n) => Number(n.trim()));
    if (nums.length === 64 && nums.every((n) => !Number.isNaN(n))) {
      return Uint8Array.from(nums);
    }
  }

  try {
    const decoded = bs58.decode(cleaned);
    if (decoded.length === 64) return decoded;
  } catch {
    return null;
  }

  return null;
}