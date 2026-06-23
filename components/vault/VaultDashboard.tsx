'use client';

import Link from 'next/link';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useEffect, useState } from 'react';
import { WalletConnectButton } from '@/components/wallet/WalletConnectButton';
import { useGamification } from '@/context/GamificationContext';
import { getSuspicionStatus } from '@/lib/gamification/gameHistory';
import { SECURITY_LIMITS } from '@/lib/gamification/security';
import { getWalletClaimStatus } from '@/lib/gamification/walletClaim';
import { fetchOnChainBongaBalance } from '@/lib/wallet/bongaSpl';
import { getExplorerAddressUrl } from '@/lib/wallet/config';

export function VaultDashboard() {
  const { state } = useGamification();
  const { publicKey, connected } = useWallet();
  const { connection } = useConnection();
  const [onChain, setOnChain] = useState<number | null>(null);

  const walletAddress = publicKey?.toBase58() ?? '';
  const claimStatus = connected
    ? getWalletClaimStatus(walletAddress, state.totalWins, state.bongaBalance)
    : null;

  const vaultRequired = SECURITY_LIMITS.MIN_VAULT_FOR_ONCHAIN_CLAIM;
  const vaultProgress = Math.min(100, (state.bongaBalance / vaultRequired) * 100);
  const vaultUnlocked = state.bongaBalance >= vaultRequired;
  const suspicion = getSuspicionStatus();

  useEffect(() => {
    if (!publicKey) {
      setOnChain(null);
      return;
    }
    fetchOnChainBongaBalance(connection, publicKey)
      .then(setOnChain)
      .catch(() => setOnChain(null));
  }, [connection, publicKey, state.bongaBalance]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {suspicion.flagged && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-100/90">
          Account under activity review — on-chain claims paused and $BONGA rewards reduced until{' '}
          {new Date(suspicion.untilMs).toLocaleString()}.
        </div>
      )}

      <div className="rounded-2xl border border-orange-500/30 bg-orange-500/5 p-6 md:p-8">
        <div className="text-xs tracking-widest text-orange-300/80 mb-2">YOUR VAULT</div>
        <div className="text-5xl font-semibold tabular-nums text-white">
          {state.bongaBalance.toLocaleString()}
        </div>
        <div className="text-sm text-white/55 mt-1">$BONGA earned in-game (local vault)</div>

        <div className="mt-6">
          <div className="flex justify-between text-xs text-white/50 mb-1.5">
            <span>On-chain claim unlock</span>
            <span>
              {state.bongaBalance.toLocaleString()} / {vaultRequired.toLocaleString()}
            </span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                vaultUnlocked ? 'bg-emerald-500' : 'bg-orange-500'
              }`}
              style={{ width: `${vaultProgress}%` }}
            />
          </div>
          <p className="text-xs text-white/45 mt-2">
            {vaultUnlocked
              ? 'Vault threshold met — connect wallet after a win to withdraw on-chain.'
              : `Earn ${(vaultRequired - state.bongaBalance).toLocaleString()} more $BONGA to unlock on-chain claims.`}
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-white mb-3">Claim requirements</h2>
          <ul className="space-y-2 text-sm text-white/65">
            <li className={vaultUnlocked ? 'text-emerald-300' : ''}>
              {vaultUnlocked ? '✓' : '○'} Vault ≥ {vaultRequired.toLocaleString()} $BONGA
            </li>
            <li className={state.totalWins >= SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM ? 'text-emerald-300' : ''}>
              {state.totalWins >= SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM ? '✓' : '○'}{' '}
              {SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM}+ wins ({state.totalWins} so far)
            </li>
            <li>Win with score &gt; 60 on a connected wallet</li>
            <li>Wallet-signed claim message (anti-replay)</li>
            <li>Your $BONGA token account must exist — you pay ~0.002 SOL rent once</li>
            <li>You pay the Solana tx fee on every claim</li>
          </ul>
          <Link href="/play" className="inline-block mt-4 text-sm text-orange-300 hover:text-orange-200 underline">
            Play to fill your vault →
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-white mb-3">Wallet status</h2>
          {!connected ? (
            <div className="space-y-3">
              <p className="text-sm text-white/60">
                Connect Phantom or Solflare to withdraw vault $BONGA on-chain after you hit 5,000.
              </p>
              <WalletConnectButton className="!bg-orange-500 hover:!bg-orange-400 !text-black !font-semibold" />
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <p className="font-mono text-orange-300 break-all">
                <a
                  href={getExplorerAddressUrl(walletAddress)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {walletAddress}
                </a>
              </p>
              <p className="text-white/65">
                On-chain $BONGA:{' '}
                <span className="text-white font-medium tabular-nums">
                  {onChain === null ? '…' : onChain.toLocaleString()}
                </span>
              </p>
              {claimStatus && (
                <p className={claimStatus.allowed ? 'text-emerald-300' : 'text-amber-300/90'}>
                  {claimStatus.allowed
                    ? `Ready to claim · ${claimStatus.claimsRemaining} left today`
                    : claimStatus.reason}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/60 leading-relaxed">
        <strong className="text-white">How it works:</strong> Wins and daily rewards fill your local vault.
        Guest saves stay local only. Once you reach 5,000 $BONGA, connect a wallet, win a game, and claim —
        the treasury sends tokens to your wallet. Your vault balance decreases by the claim amount.
        The treasury never pays SOL to create new token accounts — that cost is yours (~0.002 SOL one-time).
        <p className="mt-3">
          <Link href="/treasury" className="text-orange-300 hover:text-orange-200 underline">
            View live treasury balances →
          </Link>
        </p>
      </div>
    </div>
  );
}