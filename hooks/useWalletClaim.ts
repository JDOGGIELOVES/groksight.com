'use client';

import { useCallback, useMemo, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { toast } from 'sonner';
import { useGamification } from '@/context/GamificationContext';
import { executeGuestClaim } from '@/lib/gamification/guestClaim';
import {
  executeWalletClaim,
  getWalletClaimStatus,
  previewClaimAmount,
} from '@/lib/gamification/walletClaim';

export type ClaimPhase = 'idle' | 'pending' | 'success' | 'error';

export function useWalletClaim(score: number) {
  const { publicKey, connected, sendTransaction, wallet } = useWallet();
  const { connection } = useConnection();
  const { state, refresh } = useGamification();
  const [phase, setPhase] = useState<ClaimPhase>('idle');

  const walletAddress = publicKey?.toBase58() ?? '';
  const walletName = wallet?.adapter.name ?? 'Wallet';

  const claimStatus = useMemo(() => {
    if (!connected || !walletAddress) return null;
    return getWalletClaimStatus(walletAddress, state.totalWins);
  }, [connected, walletAddress, state.totalWins]);

  const claimAmount = previewClaimAmount(score);
  const canClaimWallet = Boolean(
    connected && score > 60 && claimStatus?.allowed && claimAmount > 0
  );
  const canClaimGuest = Boolean(!connected && score > 60 && claimAmount > 0);

  const claimRewards = useCallback(async () => {
    if (!connected || !publicKey) {
      toast.error('Connect a wallet first', {
        description: 'Use Phantom or Solflare to claim on-chain.',
      });
      return { ok: false as const };
    }

    const address = publicKey.toBase58();
    const status = getWalletClaimStatus(address, state.totalWins);
    if (!status.allowed) {
      toast.info('Claim not available yet', { description: status.reason });
      return { ok: false as const };
    }

    setPhase('pending');
    const pendingToast = toast.loading('Confirm in your wallet…', {
      description: `${walletName} · you pay the network fee`,
    });

    try {
      const result = await executeWalletClaim({
        walletAddress: address,
        totalWins: state.totalWins,
        score,
        sendTransaction: sendTransaction ?? undefined,
        connection,
      });

      toast.dismiss(pendingToast);

      if (!result.ok) {
        setPhase('error');
        toast.error('Claim failed', { description: result.error });
        return result;
      }

      setPhase('success');
      refresh();
      toast.success(`Claimed +${result.claimAmount} $BONGA!`, {
        description: `Confirmed on Solana · ${walletName}`,
        duration: 5500,
      });
      setTimeout(() => setPhase('idle'), 3000);
      return result;
    } catch (err) {
      toast.dismiss(pendingToast);
      setPhase('error');
      const message = err instanceof Error ? err.message : 'Transaction rejected';
      toast.error('Claim failed', { description: message });
      setTimeout(() => setPhase('idle'), 3000);
      return { ok: false as const, error: message };
    }
  }, [connected, publicKey, score, sendTransaction, connection, state.totalWins, refresh, walletName]);

  const claimGuestRewards = useCallback(async () => {
    setPhase('pending');
    const pendingToast = toast.loading('Saving to local vault…');

    const result = executeGuestClaim(score);
    toast.dismiss(pendingToast);

    if (!result.ok) {
      setPhase('error');
      toast.info('Vault claim unavailable', { description: result.error });
      setTimeout(() => setPhase('idle'), 2500);
      return result;
    }

    setPhase('success');
    refresh();
    toast.success(`+${result.claimAmount} $BONGA saved to vault`, {
      description: 'Guest mode · connect wallet for on-chain claims',
      duration: 5000,
    });
    setTimeout(() => setPhase('idle'), 3000);
    return { ok: true as const, claimAmount: result.claimAmount };
  }, [score, refresh]);

  const isClaiming = phase === 'pending';

  return {
    claimRewards,
    claimGuestRewards,
    phase,
    isClaiming,
    claimStatus,
    canClaimWallet,
    canClaimGuest,
    claimAmount,
    claimsRemaining: claimStatus?.claimsRemaining ?? 0,
    walletName,
  };
}