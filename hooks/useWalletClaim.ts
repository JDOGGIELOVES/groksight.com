'use client';

import { useCallback, useMemo, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { toast } from 'sonner';
import { useGamification } from '@/context/GamificationContext';
import { executeGuestClaim } from '@/lib/gamification/guestClaim';
import {
  checkForSuspiciousActivity,
  SUSPICIOUS_ACTIVITY_MESSAGE,
} from '@/lib/gamification/gameHistory';
import { SECURITY_LIMITS } from '@/lib/gamification/security';
import {
  executeWalletClaim,
  getWalletClaimStatus,
  previewClaimAmount,
} from '@/lib/gamification/walletClaim';
import { getExplorerTxUrl } from '@/lib/wallet/config';

export type ClaimPhase = 'idle' | 'pending' | 'success' | 'error';

export function useWalletClaim(score: number) {
  const { publicKey, connected, sendTransaction, signMessage, wallet } = useWallet();
  const { connection } = useConnection();
  const { state, refresh } = useGamification();
  const [phase, setPhase] = useState<ClaimPhase>('idle');
  const [lastSignature, setLastSignature] = useState<string | null>(null);

  const walletAddress = publicKey?.toBase58() ?? '';
  const walletName = wallet?.adapter.name ?? 'Wallet';

  const claimStatus = useMemo(() => {
    if (!connected || !walletAddress) return null;
    return getWalletClaimStatus(walletAddress, state.totalWins, state.bongaBalance);
  }, [connected, walletAddress, state.totalWins, state.bongaBalance]);

  const claimAmount = previewClaimAmount(score);
  const suspicionBlocked = checkForSuspiciousActivity();
  const canClaimWallet = Boolean(
    connected && score > 60 && claimStatus?.allowed && claimAmount > 0 && !suspicionBlocked
  );
  const canClaimGuest = Boolean(
    !connected &&
      score > 60 &&
      claimAmount > 0 &&
      !suspicionBlocked &&
      state.totalWins >= SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM
  );

  const claimRewards = useCallback(async () => {
    if (checkForSuspiciousActivity()) {
      toast.warning('Claim paused', { description: SUSPICIOUS_ACTIVITY_MESSAGE });
      return { ok: false as const };
    }

    if (!connected || !publicKey) {
      toast.error('Connect a wallet first', {
        description: 'Use Phantom or Solflare to claim on-chain.',
      });
      return { ok: false as const };
    }

    if (!sendTransaction) {
      toast.error('Wallet cannot sign', { description: 'Try reconnecting your wallet.' });
      return { ok: false as const };
    }

    if (!signMessage) {
      toast.error('Wallet cannot sign messages', {
        description: 'Use Phantom or Solflare for secured claims.',
      });
      return { ok: false as const };
    }

    const address = publicKey.toBase58();
    const status = getWalletClaimStatus(address, state.totalWins, state.bongaBalance);
    if (!status.allowed) {
      toast.info('Claim not available yet', { description: status.reason });
      return { ok: false as const };
    }

    setPhase('pending');
    setLastSignature(null);

    const pendingToast = toast.loading('Sign claim + confirm in wallet…', {
      description: `${walletName} · you pay the Solana network fee`,
    });

    try {
      const result = await executeWalletClaim({
        walletAddress: address,
        totalWins: state.totalWins,
        perfectGames: state.perfectGames,
        vaultBalance: state.bongaBalance,
        score,
        signMessage,
        sendTransaction,
        connection,
      });

      toast.dismiss(pendingToast);

      if (!result.ok) {
        setPhase('error');
        if (result.mode === 'spl-ata-setup' && result.signature) {
          setLastSignature(result.signature);
          toast.info('Token account created', { description: result.error, duration: 8000 });
        } else {
          toast.error('Claim failed', { description: result.error });
        }
        setTimeout(() => setPhase('idle'), 3500);
        return result;
      }

      setPhase('success');
      setLastSignature(result.signature ?? null);
      refresh();

      const explorer = result.signature ? getExplorerTxUrl(result.signature) : null;
      toast.success(`Claimed +${result.claimAmount} $BONGA on-chain!`, {
        description: explorer
          ? `Vault → wallet · tx ${result.signature?.slice(0, 10)}…`
          : `Vault → wallet · ${walletName}`,
        duration: 8000,
        action: explorer
          ? { label: 'View tx', onClick: () => window.open(explorer, '_blank', 'noopener,noreferrer') }
          : undefined,
      });

      setTimeout(() => setPhase('idle'), 4000);
      return result;
    } catch (err) {
      toast.dismiss(pendingToast);
      setPhase('error');
      const message = err instanceof Error ? err.message : 'Transaction rejected';
      toast.error('Claim failed', { description: message });
      setTimeout(() => setPhase('idle'), 3500);
      return { ok: false as const, error: message };
    }
  }, [
    connected,
    publicKey,
    score,
    signMessage,
    sendTransaction,
    connection,
    state.totalWins,
    state.perfectGames,
    state.bongaBalance,
    refresh,
    walletName,
  ]);

  const claimGuestRewards = useCallback(async () => {
    if (checkForSuspiciousActivity()) {
      toast.warning('Claim paused', { description: SUSPICIOUS_ACTIVITY_MESSAGE });
      return { ok: false as const };
    }

    setPhase('pending');
    const pendingToast = toast.loading('Saving to guest vault…', {
      description: 'No wallet connected — local save only',
    });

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
      description: 'Guest mode · reach 5,000 vault $BONGA for on-chain claims',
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
    vaultBalance: state.bongaBalance,
    walletName,
    lastSignature,
    connected,
  };
}