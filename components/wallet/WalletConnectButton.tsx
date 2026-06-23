'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';

interface WalletConnectButtonProps {
  className?: string;
  connectedClassName?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASS = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm font-semibold',
};

/**
 * Prominent Connect Wallet control — opens Phantom / Solflare picker.
 */
export function WalletConnectButton({
  className = '',
  connectedClassName = '',
  size = 'md',
}: WalletConnectButtonProps) {
  const { connected, connecting, disconnecting, disconnect, wallet } = useWallet();
  const { setVisible } = useWalletModal();

  const walletLabel = wallet?.adapter.name ?? 'Wallet';

  if (connected) {
    return (
      <button
        type="button"
        onClick={() => void disconnect()}
        disabled={disconnecting}
        className={
          connectedClassName ||
          `rounded-full border border-white/20 bg-white/10 hover:bg-white/15 text-white/90 transition ${SIZE_CLASS[size]} ${className}`
        }
        title={`Disconnect ${walletLabel}`}
      >
        {disconnecting ? 'Disconnecting…' : 'Disconnect'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setVisible(true)}
      disabled={connecting}
      className={
        className ||
        `rounded-full bg-orange-500 hover:bg-orange-400 text-black font-semibold shadow-lg shadow-orange-500/30 transition disabled:opacity-70 ${SIZE_CLASS[size]}`
      }
      title="Connect Phantom or Solflare"
    >
      {connecting ? (
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border-2 border-black/30 border-t-black animate-spin" />
          Connecting…
        </span>
      ) : (
        'Connect Wallet'
      )}
    </button>
  );
}