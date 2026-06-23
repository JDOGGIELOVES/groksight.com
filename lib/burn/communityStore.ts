import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

export interface BurnForgeStats {
  communityBurned: number;
  forgePurchases: number;
  updatedAt: string;
}

const DATA_FILE = join(process.cwd(), 'data', 'burn-forge.json');
const TMP_FILE = '/tmp/gs-burn-forge.json';

let memoryStats: BurnForgeStats | null = null;

function readJsonFile(path: string): BurnForgeStats | null {
  try {
    if (!existsSync(path)) return null;
    const raw = JSON.parse(readFileSync(path, 'utf8')) as Partial<BurnForgeStats>;
    return {
      communityBurned: Math.max(0, Math.floor(Number(raw.communityBurned ?? 0))),
      forgePurchases: Math.max(0, Math.floor(Number(raw.forgePurchases ?? 0))),
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
    };
  } catch {
    return null;
  }
}

function envBaseline(): number {
  const n = Number(process.env.COMMUNITY_BURN_BASELINE);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

function loadPersistedStats(): BurnForgeStats {
  const fromFile = readJsonFile(DATA_FILE);
  const fromTmp = readJsonFile(TMP_FILE);
  const communityBurned = Math.max(
    envBaseline(),
    fromFile?.communityBurned ?? 0,
    fromTmp?.communityBurned ?? 0
  );
  const forgePurchases = Math.max(fromFile?.forgePurchases ?? 0, fromTmp?.forgePurchases ?? 0);
  const updatedAt =
    fromTmp?.updatedAt || fromFile?.updatedAt || new Date(0).toISOString();

  return { communityBurned, forgePurchases, updatedAt };
}

function persistStats(stats: BurnForgeStats): void {
  const payload = JSON.stringify(stats, null, 2);
  for (const path of [TMP_FILE, DATA_FILE]) {
    try {
      writeFileSync(path, payload, 'utf8');
    } catch {
      // Expected on Vercel read-only deploy bundle; in-memory overlay still applies.
    }
  }
}

export function getCommunityBurnStats(): BurnForgeStats {
  if (memoryStats) return memoryStats;
  return loadPersistedStats();
}

export function recordCommunityBurn(amount: number): BurnForgeStats {
  const floored = Math.floor(amount);
  if (floored <= 0) return getCommunityBurnStats();

  const current = getCommunityBurnStats();
  const next: BurnForgeStats = {
    communityBurned: current.communityBurned + floored,
    forgePurchases: current.forgePurchases + 1,
    updatedAt: new Date().toISOString(),
  };

  memoryStats = next;
  persistStats(next);
  return next;
}