'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletClaim, type ClaimPhase } from '@/hooks/useWalletClaim';

interface ClaimRewardsButtonProps {
  score: number;
  className?: string;
  guestClassName?: string;
  onSuccess?: () => void;
}

const PHASE_LABEL: Record<ClaimPhase, string> = {
  idle: '',
  pending: 'CONFIRM IN WALLET…',
  success: 'CLAIMED!',
  error: 'TRY AGAIN',
};

export function ClaimRewardsButton({
  score,
  className = 'px-8 py-2.5 text-sm rounded-2xl font-medium disabled:opacity-70',
  guestClassName,
  onSuccess,
}: ClaimRewardsButtonProps) {
  const { connected } = useWallet();
  const {
    claimRewards,
    claimGuestRewards,
    phase,
    isClaiming,
    canClaimWallet,
    canClaimGuest,
    claimAmount,
    claimStatus,
    walletName,
  } = useWalletClaim(score);

  if (score <= 60) return null;

  const handleWalletClaim = async () => {
    const result = await claimRewards();
    if (result?.ok) onSuccess?.();
  };

  const handleGuestClaim = async () => {
    const result = await claimGuestRewards();
    if (result?.ok) onSuccess?.();
  };

  if (connected) {
    const label =
      phase === 'pending'
        ? PHASE_LABEL.pending
        : phase === 'success'
          ? PHASE_LABEL.success
          : `CLAIM ${claimAmount} $BONGA`;

    return (
      <button
        type="button"
        onClick={handleWalletClaim}
        disabled={isClaiming || !canClaimWallet}
        title={
          !canClaimWallet
            ? claimStatus?.reason
            : `${walletName} · you pay the Solana network fee`
        }
        className={className}
      >
        {isClaiming ? PHASE_LABEL.pending : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleGuestClaim}
      disabled={isClaiming || !canClaimGuest}
      title="Saves to your local vault — connect Phantom or Solflare for on-chain claims"
      className={guestClassName ?? `${className} border border-white/25 bg-white/10`}
    >
      {isClaiming ? 'SAVING…' : `SAVE ${claimAmount} $BONGA`}
    </button>
  );
}