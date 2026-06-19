'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { toast } from 'sonner';
import { useGamification } from '@/context/GamificationContext';
import { formatSol, shortenAddress } from '@/lib/wallet/config';

const MAX_RECONNECT_ATTEMPTS = 3;
const RECONNECT_DELAY_MS = 2500;

export function useWalletIntegration() {
  const { connection } = useConnection();
  const { publicKey, connected, connecting, disconnecting, wallet, connect } = useWallet();
  const { state: gamiState } = useGamification();

  const [solBalance, setSolBalance] = useState<number | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const wasConnectedRef = useRef(false);
  const reconnectingRef = useRef(false);

  const walletName = wallet?.adapter.name ?? 'Wallet';
  const address = publicKey?.toBase58() ?? '';
  const shortAddress = address ? shortenAddress(address) : '';

  const refreshSolBalance = useCallback(async () => {
    if (!publicKey) {
      setSolBalance(null);
      return;
    }
    try {
      const lamports = await connection.getBalance(publicKey, 'confirmed');
      setSolBalance(lamports);
    } catch {
      setSolBalance(null);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    if (connected && publicKey) {
      wasConnectedRef.current = true;
      setReconnectAttempts(0);
      reconnectingRef.current = false;
      refreshSolBalance();
      const interval = setInterval(refreshSolBalance, 30_000);
      return () => clearInterval(interval);
    }
    setSolBalance(null);
  }, [connected, publicKey, refreshSolBalance]);

  const attemptReconnect = useCallback(async () => {
    if (!wallet || reconnectingRef.current || reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      return;
    }
    reconnectingRef.current = true;
    setReconnectAttempts((n) => n + 1);
    toast.info(`Reconnecting to ${wallet.adapter.name}…`, { duration: 3500 });
    try {
      await connect();
      toast.success(`${wallet.adapter.name} connected`, {
        description: shortenAddress(publicKey?.toBase58() ?? ''),
      });
      setReconnectAttempts(0);
    } catch {
      if (reconnectAttempts + 1 >= MAX_RECONNECT_ATTEMPTS) {
        toast('Playing in Guest Mode', {
          description: 'Connect Phantom or Solflare anytime to claim on-chain.',
          duration: 5000,
        });
      } else {
        toast.error('Reconnect failed', { description: 'Will retry shortly…' });
      }
    } finally {
      reconnectingRef.current = false;
    }
  }, [wallet, connect, reconnectAttempts, publicKey]);

  const prevConnectedRef = useRef(connected);

  useEffect(() => {
    const wasConnected = prevConnectedRef.current;
    prevConnectedRef.current = connected;

    if (wasConnected && !connected && !connecting && !disconnecting) {
      toast.error('Wallet disconnected', {
        description: 'Attempting to reconnect…',
        duration: 4000,
      });
      const timer = setTimeout(() => {
        void attemptReconnect();
      }, RECONNECT_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [connected, connecting, disconnecting, attemptReconnect]);

  const statusLabel = connecting
    ? 'CONNECTING…'
    : disconnecting
      ? 'DISCONNECTING…'
      : connected
        ? walletName.toUpperCase()
        : 'GUEST MODE';

  const statusColor = connected ? 'bg-emerald-400' : connecting ? 'bg-amber-400' : 'bg-white/40';

  return {
    connected,
    connecting,
    disconnecting,
    walletName,
    address,
    shortAddress,
    solBalance,
    bongaBalance: gamiState.bongaBalance,
    statusLabel,
    statusColor,
    refreshSolBalance,
  };
}