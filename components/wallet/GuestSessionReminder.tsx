'use client';

import { useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { toast } from 'sonner';
import { SECURITY_LIMITS } from '@/lib/gamification/security';

const SESSION_KEY = 'gs-guest-session-tip-v1';

/** One gentle toast per browser session when playing without a wallet. */
export function GuestSessionReminder() {
  const { connected } = useWallet();

  useEffect(() => {
    if (connected || typeof window === 'undefined') return;
    if (sessionStorage.getItem(SESSION_KEY)) return;
    sessionStorage.setItem(SESSION_KEY, '1');

    toast.info('Playing as guest?', {
      description: `Your $BONGA vault saves in this browser only — same device & browser each visit. Tap SAVE after wins. Connect a wallet at ${SECURITY_LIMITS.MIN_VAULT_FOR_ONCHAIN_CLAIM.toLocaleString()} for on-chain backup.`,
      duration: 9000,
    });
  }, [connected]);

  return null;
}