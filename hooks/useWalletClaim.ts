'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Connection } from '@solana/web3.js';
import { toast } from 'sonner';
import { useGamification } from '@/context/GamificationContext';
import {
  executeWalletClaim,
  getWalletClaimStatus,
  previewClaimAmount,
} from '@/lib/gamification/walletClaim';

export function useWalletClaim(score: number) {
  const { publicKey, connected, sendTransaction } = useWallet();
  const { state, refresh } = useGamification();
  const connection = useRef(new Connection('https://api.devnet.solana.com'));
  const [isClaiming, setIsClaiming] = useState(false);

  const walletAddress = publicKey?.toBase58() ?? '';

  const claimStatus = useMemo(() => {
    if (!connected || !walletAddress) return null;
    return getWalletClaimStatus(walletAddress, state.totalWins);
  }, [connected, walletAddress, state.totalWins]);

  const claimAmount = previewClaimAmount(score);
  const canClaimWallet = Boolean(
    connected && score > 60 && claimStatus?.allowed && claimAmount > 0
  );

  const claimRewards = useCallback(async () => {
    if (!connected || !publicKey) {
      toast.error('Connect Phantom Wallet to claim $BONGA');
      return;
    }

    const address = publicKey.toBase58();
    const status = getWalletClaimStatus(address, state.totalWins);
    if (!status.allowed) {
      toast.info('Claim not available yet', { description: status.reason });
      return;
    }

    setIsClaiming(true);
    try {
      const result = await executeWalletClaim({
        walletAddress: address,
        totalWins: state.totalWins,
        score,
        sendTransaction: sendTransaction ?? undefined,
        connection: connection.current,
      });

      if (!result.ok) {
        toast.error('Claim failed', { description: result.error });
        return;
      }

      refresh();
      toast.success(`Claimed +${result.claimAmount} $BONGA!`, {
        description: 'You paid the Solana network fee · Phantom confirmed',
        duration: 5500,
      });
      return result;
    } finally {
      setIsClaiming(false);
    }
  }, [connected, publicKey, score, sendTransaction, state.totalWins, refresh]);

  return {
    claimRewards,
    isClaiming,
    claimStatus,
    canClaimWallet,
    claimAmount,
    claimsRemaining: claimStatus?.claimsRemaining ?? 0,
  };
}