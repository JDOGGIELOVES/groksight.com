'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { toast } from 'sonner';
import { useGamification } from '@/context/GamificationContext';
import { fetchOnChainBongaBalance } from '@/lib/wallet/bongaSpl';
import { shortenAddress } from '@/lib/wallet/config';

const MAX_RECONNECT_ATTEMPTS = 3;
const RECONNECT_DELAY_MS = 2500;

export function useWalletIntegration() {
  const { connection } = useConnection();
  const { publicKey, connected, connecting, disconnecting, wallet, connect, disconnect } = useWallet();
  const { state: gamiState } = useGamification();

  const [onChainBonga, setOnChainBonga] = useState<number | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const reconnectingRef = useRef(false);
  const userDisconnectedRef = useRef(false);

  const walletName = wallet?.adapter.name ?? 'Wallet';
  const address = publicKey?.toBase58() ?? '';
  const shortAddress = address ? shortenAddress(address) : '';

  const refreshOnChainBonga = useCallback(async () => {
    if (!publicKey) {
      setOnChainBonga(null);
      return;
    }
    const balance = await fetchOnChainBongaBalance(connection, publicKey);
    setOnChainBonga(balance);
  }, [connection, publicKey]);

  useEffect(() => {
    if (connected && publicKey) {
      setReconnectAttempts(0);
      reconnectingRef.current = false;
      userDisconnectedRef.current = false;
      void refreshOnChainBonga();
      const interval = setInterval(() => void refreshOnChainBonga(), 30_000);
      return () => clearInterval(interval);
    }
    setOnChainBonga(null);
  }, [connected, publicKey, refreshOnChainBonga]);

  const attemptReconnect = useCallback(async () => {
    if (!wallet || reconnectingRef.current || userDisconnectedRef.current) return;
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) return;

    reconnectingRef.current = true;
    const attempt = reconnectAttempts + 1;
    setReconnectAttempts(attempt);

    toast.info(`Reconnecting to ${wallet.adapter.name}…`, {
      description: `Attempt ${attempt} of ${MAX_RECONNECT_ATTEMPTS}`,
      duration: 3500,
    });

    try {
      await connect();
      toast.success(`${wallet.adapter.name} connected`, {
        description: shortenAddress(publicKey?.toBase58() ?? address),
      });
      setReconnectAttempts(0);
    } catch {
      if (attempt >= MAX_RECONNECT_ATTEMPTS) {
        toast('Playing in Guest Mode', {
          description: 'Connect Phantom or Solflare anytime to claim on-chain.',
          duration: 5000,
        });
      } else {
        toast.error('Reconnect failed', { description: 'Retrying shortly…' });
      }
    } finally {
      reconnectingRef.current = false;
    }
  }, [wallet, connect, reconnectAttempts, publicKey, address]);

  const prevConnectedRef = useRef(connected);
  const prevDisconnectingRef = useRef(disconnecting);

  useEffect(() => {
    if (prevDisconnectingRef.current && !disconnecting && !connected) {
      userDisconnectedRef.current = true;
    }
    prevDisconnectingRef.current = disconnecting;
  }, [disconnecting, connected]);

  useEffect(() => {
    const wasConnected = prevConnectedRef.current;
    prevConnectedRef.current = connected;

    if (wasConnected && !connected && !connecting && !disconnecting && !userDisconnectedRef.current) {
      toast.warning('Wallet disconnected', {
        description: 'Attempting to reconnect…',
        duration: 4000,
      });
      const timer = setTimeout(() => void attemptReconnect(), RECONNECT_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [connected, connecting, disconnecting, attemptReconnect]);

  const lastToastedAddress = useRef<string | null>(null);

  useEffect(() => {
    if (connected && address) {
      if (lastToastedAddress.current !== address) {
        lastToastedAddress.current = address;
        toast.success(`${walletName} connected`, {
          id: 'wallet-connected',
          description: shortenAddress(address),
          duration: 3000,
        });
      }
      return;
    }
    lastToastedAddress.current = null;
  }, [connected, address, walletName]);

  const statusLabel = connecting
    ? 'CONNECTING…'
    : disconnecting
      ? 'DISCONNECTING…'
      : connected
        ? walletName.toUpperCase()
        : 'GUEST MODE';

  const statusColor = connected
    ? 'bg-emerald-400'
    : connecting
      ? 'bg-amber-400 animate-pulse'
      : 'bg-white/40';

  return {
    connected,
    connecting,
    disconnecting,
    walletName,
    address,
    shortAddress,
    onChainBonga,
    vaultBonga: gamiState.bongaBalance,
    bongaBalance: gamiState.bongaBalance,
    statusLabel,
    statusColor,
    guestMode: !connected,
    refreshOnChainBonga,
    disconnect,
  };
}