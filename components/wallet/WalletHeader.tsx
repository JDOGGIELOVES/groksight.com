'use client';

import { WalletConnectButton } from '@/components/wallet/WalletConnectButton';
import { GuestSessionReminder } from '@/components/wallet/GuestSessionReminder';
import { LevelChip } from '@/components/gamification/LevelChip';
import { useWalletIntegration } from '@/hooks/useWalletIntegration';

export interface WalletHeaderAccent {
  chip: string;
  button?: string;
  address: string;
  border?: string;
}

interface WalletHeaderProps {
  accent: WalletHeaderAccent;
  compact?: boolean;
}

export function WalletHeader({ accent, compact }: WalletHeaderProps) {
  const {
    connected,
    connecting,
    shortAddress,
    onChainBonga,
    vaultBonga,
    statusLabel,
    statusColor,
    walletName,
    guestMode,
  } = useWalletIntegration();

  const displayBonga = connected && onChainBonga !== null ? onChainBonga : vaultBonga;
  const bongaLabel = connected && onChainBonga !== null ? 'on-chain' : 'vault';

  return (
    <>
      <GuestSessionReminder />
      <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
      <div
        className={`${compact ? 'hidden sm:flex' : 'hidden md:flex'} items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border text-xs`}
        style={{ borderColor: accent.border ?? 'rgba(255,255,255,0.1)' }}
      >
        <div className={`w-2 h-2 rounded-full ${connecting ? 'animate-pulse' : ''} ${statusColor}`} />
        <span className="text-white/70 font-mono tracking-wide">{statusLabel}</span>
      </div>

      <LevelChip accent={accent.chip} />

      <WalletConnectButton
        size={compact ? 'sm' : 'md'}
        className={
          accent.button
            ? `!rounded-full border font-medium ${accent.button}`
            : undefined
        }
      />

      {connected ? (
        <div className="text-right text-xs leading-tight min-w-[92px]">
          <div className="font-mono font-medium" style={{ color: accent.address }}>
            {shortAddress}
          </div>
          <div className="text-white/60 tabular-nums">
            {displayBonga.toLocaleString()} $BONGA
            <span className="text-white/35 ml-1">({bongaLabel})</span>
          </div>
          <div className="text-[10px] text-emerald-400/80">{walletName}</div>
        </div>
      ) : (
        <div className="text-right text-[10px] text-white/45 max-w-[160px] leading-snug hidden sm:block">
          {guestMode && (
            <>
              <span className="text-amber-200/80 font-medium">Guest · browser-only vault</span>
              <br />
              {vaultBonga.toLocaleString()} $BONGA saved locally
              <br />
              Same device &amp; browser to keep it
            </>
          )}
        </div>
      )}
    </div>
    </>
  );
}