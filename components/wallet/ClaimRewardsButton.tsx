'use client';

import { GuestVaultNotice } from '@/components/wallet/GuestVaultNotice';
import { useGamification } from '@/context/GamificationContext';
import { ClaimPhase, useWalletClaim } from '@/hooks/useWalletClaim';
import { SECURITY_LIMITS } from '@/lib/gamification/security';
import { getExplorerTxUrl } from '@/lib/wallet/config';

interface ClaimRewardsButtonProps {
  score: number;
  className?: string;
  guestClassName?: string;
  onSuccess?: () => void;
}

const PHASE_HINT: Record<ClaimPhase, string> = {
  idle: '',
  pending: 'Sign the claim message, then approve the SPL transfer. You pay the Solana fee.',
  success: 'Rewards credited! Check your vault balance.',
  error: 'Something went wrong — try again or use Guest Mode.',
};

export function ClaimRewardsButton({
  score,
  className = 'px-8 py-2.5 text-sm rounded-2xl font-medium disabled:opacity-70',
  guestClassName,
  onSuccess,
}: ClaimRewardsButtonProps) {
  const { state } = useGamification();
  const {
    claimRewards,
    claimGuestRewards,
    phase,
    isClaiming,
    canClaimWallet,
    canClaimGuest,
    claimAmount,
    claimStatus,
    vaultBalance,
    walletName,
    lastSignature,
    connected,
  } = useWalletClaim(score);

  const winsUntilSave = Math.max(0, SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM - state.totalWins);

  if (score <= 60) return null;

  const handleWalletClaim = async () => {
    const result = await claimRewards();
    if (result?.ok) onSuccess?.();
  };

  const handleGuestClaim = async () => {
    const result = await claimGuestRewards();
    if (result?.ok) onSuccess?.();
  };

  const statusHint = PHASE_HINT[phase];

  if (connected) {
    const label =
      phase === 'pending'
        ? 'CONFIRM IN WALLET…'
        : phase === 'success'
          ? 'CLAIMED!'
          : phase === 'error'
            ? 'TRY AGAIN'
            : `CLAIM ${claimAmount} $BONGA`;

    return (
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={handleWalletClaim}
          disabled={isClaiming || !canClaimWallet}
          title={
            !canClaimWallet
              ? claimStatus?.reason ?? 'Too many perfect games recently. Take a break!'
              : `${walletName} · SPL transfer · you pay network fee`
          }
          className={className}
        >
          {label}
        </button>
        {statusHint && (
          <p className="text-[10px] text-white/45 max-w-[220px] text-center leading-snug">{statusHint}</p>
        )}
        {!canClaimWallet && claimStatus?.vaultShortfall ? (
          <p className="text-[10px] text-amber-300/80 max-w-[240px] text-center leading-snug">
            Vault: {vaultBalance.toLocaleString()} / {claimStatus.vaultRequired.toLocaleString()} $BONGA
          </p>
        ) : null}
        {lastSignature && phase === 'success' && (
          <a
            href={getExplorerTxUrl(lastSignature)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-orange-300/90 hover:text-orange-200 underline font-mono"
          >
            tx {lastSignature.slice(0, 10)}…
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 w-full max-w-md">
      <button
        type="button"
        onClick={handleGuestClaim}
        disabled={isClaiming || !canClaimGuest}
        title="Saves to this browser's vault — connect a wallet later for on-chain claims"
        className={guestClassName ?? `${className} border border-amber-500/35 bg-amber-500/15`}
      >
        {isClaiming ? 'SAVING…' : `SAVE ${claimAmount} $BONGA`}
      </button>
      {winsUntilSave > 0 ? (
        <p className="text-[10px] text-amber-300/80 max-w-[260px] text-center leading-snug">
          Play {winsUntilSave} more win{winsUntilSave === 1 ? '' : 's'} to unlock SAVE — win rewards still bank
          automatically.
        </p>
      ) : (
        <p className="text-[10px] text-white/45 max-w-[260px] text-center leading-snug">
          Banks to <strong className="text-white/60">this browser</strong> — tap SAVE so this win isn&apos;t lost if you
          switch devices.
        </p>
      )}
      <GuestVaultNotice variant="win" className="w-full" />
    </div>
  );
}