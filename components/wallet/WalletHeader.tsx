'use client';

import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LevelChip } from '@/components/gamification/LevelChip';
import { useWalletIntegration } from '@/hooks/useWalletIntegration';
import { formatSol } from '@/lib/wallet/config';

export interface WalletHeaderAccent {
  chip: string;
  button: string;
  address: string;
  border?: string;
}

interface WalletHeaderProps {
  accent: WalletHeaderAccent;
}

export function WalletHeader({ accent }: WalletHeaderProps) {
  const {
    connected,
    connecting,
    shortAddress,
    solBalance,
    bongaBalance,
    statusLabel,
    statusColor,
    walletName,
  } = useWalletIntegration();

  return (
    <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
      <div
        className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border text-xs"
        style={{ borderColor: accent.border ?? 'rgba(255,255,255,0.1)' }}
      >
        <div className={`w-2 h-2 rounded-full animate-pulse ${statusColor}`} />
        <span className="text-white/70">{statusLabel}</span>
      </div>

      <LevelChip accent={accent.chip} />

      <WalletMultiButton
        className={`wallet-btn !text-sm !px-4 sm:!px-5 !py-2 rounded-full border ${accent.button}`}
      />

      {connected && (
        <div className="text-right text-xs leading-tight min-w-[88px]">
          <div className="font-mono" style={{ color: accent.address }}>
            {shortAddress}
          </div>
          <div className="text-white/55">
            {solBalance !== null ? `${formatSol(solBalance)} SOL` : '… SOL'}
          </div>
          <div className="text-white/60">{bongaBalance.toLocaleString()} $BONGA</div>
        </div>
      )}

      {!connected && !connecting && (
        <div className="hidden sm:block text-right text-[10px] text-white/45 max-w-[120px] leading-snug">
          Guest vault · {bongaBalance.toLocaleString()} $BONGA
        </div>
      )}

      {connecting && (
        <span className="text-[10px] text-amber-300/90 font-mono">Opening {walletName}…</span>
      )}
    </div>
  );
}