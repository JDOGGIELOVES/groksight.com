'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BONGA_MINT_ADDRESS,
  getExplorerAddressUrl,
  TREASURY_PUBLIC_KEY,
} from '@/lib/wallet/config';

interface TreasuryData {
  treasury: string;
  mint: string;
  sol: number;
  bonga: number;
  fetchedAt: string;
  minVaultForClaim: number;
  payoutsEnabled: boolean;
  payoutsBlockedReason?: string;
}

const POLL_MS = 30_000;

export function TreasuryDashboard() {
  const [data, setData] = useState<TreasuryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTreasury = useCallback(async () => {
    try {
      const res = await fetch('/api/treasury', { cache: 'no-store' });
      const json = (await res.json()) as TreasuryData & { ok?: boolean; error?: string };
      if (!res.ok || json.ok === false) {
        throw new Error(json.error ?? 'Failed to load treasury');
      }
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Treasury unavailable');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTreasury();
    const id = setInterval(fetchTreasury, POLL_MS);
    return () => clearInterval(id);
  }, [fetchTreasury]);

  const treasury = data?.treasury ?? TREASURY_PUBLIC_KEY;
  const mint = data?.mint ?? BONGA_MINT_ADDRESS;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-orange-500/25 bg-orange-500/5 p-6">
          <div className="text-xs tracking-widest text-orange-300/80 mb-2">TREASURY SOL</div>
          <div className="text-4xl font-semibold tabular-nums text-white">
            {loading && !data ? '…' : (data?.sol ?? 0).toLocaleString(undefined, { maximumFractionDigits: 4 })}
          </div>
          <p className="text-sm text-white/50 mt-2">Reserved for network ops — never spent on player rent</p>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-6">
          <div className="text-xs tracking-widest text-amber-300/80 mb-2">TREASURY $BONGA</div>
          <div className="text-4xl font-semibold tabular-nums text-white">
            {loading && !data ? '…' : (data?.bonga ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </div>
          <p className="text-sm text-white/50 mt-2">On-chain pool for verified vault withdrawals</p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Live status</h2>
          <span
            className={`text-xs font-mono px-3 py-1 rounded-full border ${
              data?.payoutsEnabled
                ? 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10'
                : 'border-red-500/40 text-red-300 bg-red-500/10'
            }`}
          >
            {data?.payoutsEnabled ? 'Payouts active' : 'Payouts paused'}
          </span>
        </div>

        {data?.payoutsBlockedReason && (
          <p className="text-sm text-red-300/90">{data.payoutsBlockedReason}</p>
        )}

        <dl className="grid sm:grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-white/45">Treasury wallet</dt>
            <dd className="font-mono text-orange-300/90 break-all">
              <a href={getExplorerAddressUrl(treasury)} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {treasury}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-white/45">$BONGA mint</dt>
            <dd className="font-mono text-amber-300/90 break-all">
              <a href={getExplorerAddressUrl(mint)} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {mint}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-white/45">Min vault to claim</dt>
            <dd className="text-white font-medium">
              {(data?.minVaultForClaim ?? 5000).toLocaleString()} $BONGA
            </dd>
          </div>
          <div>
            <dt className="text-white/45">Last updated</dt>
            <dd className="text-white/70 font-mono text-xs">
              {data?.fetchedAt ? new Date(data.fetchedAt).toLocaleString() : '—'}
            </dd>
          </div>
        </dl>

        {error && <p className="text-sm text-red-300/80">{error}</p>}

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchTreasury();
          }}
          className="text-sm text-orange-300 hover:text-orange-200 underline"
        >
          Refresh now
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-semibold text-white mb-3">Security rules</h2>
        <ul className="space-y-2 text-sm text-white/65 leading-relaxed list-disc pl-5">
          <li>Treasury only sends SPL transfers — never creates wallets or pays ATA rent.</li>
          <li>Players must hold at least 5,000 $BONGA in their local vault before on-chain withdrawal.</li>
          <li>Every claim requires a wallet signature + server verification of score and vault balance.</li>
          <li>You pay the Solana transaction fee on every claim (~0.000005 SOL + priority).</li>
          <li>Rate limits: 3 claims per wallet per 24h, 30-minute cooldown, 20+ wins required.</li>
          <li>Shared treasury with Bonga Bonk Miner — same on-chain wallet, audited transfer path.</li>
        </ul>
        <p className="mt-4 text-sm">
          <Link href="/vault" className="text-orange-300 hover:text-orange-200 underline">
            View your vault →
          </Link>
        </p>
      </div>
    </div>
  );
}