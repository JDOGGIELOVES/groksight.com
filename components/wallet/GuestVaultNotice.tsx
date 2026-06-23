'use client';

import Link from 'next/link';
import { useWallet } from '@solana/wallet-adapter-react';
import { SECURITY_LIMITS } from '@/lib/gamification/security';

interface GuestVaultNoticeProps {
  variant?: 'panel' | 'compact' | 'win';
  className?: string;
}

const SAVE_AFTER_WINS = SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM;
const VAULT_GATE = SECURITY_LIMITS.MIN_VAULT_FOR_ONCHAIN_CLAIM;

export function GuestVaultNotice({ variant = 'panel', className = '' }: GuestVaultNoticeProps) {
  const { connected } = useWallet();
  if (connected) return null;

  if (variant === 'compact') {
    return (
      <p className={`text-[10px] text-amber-200/75 leading-snug ${className}`}>
        Guest vault · saved in this browser only ·{' '}
        <Link href="/vault" className="text-orange-300/90 underline hover:text-orange-200">
          how to protect $BONGA
        </Link>
      </p>
    );
  }

  if (variant === 'win') {
    return (
      <div
        className={`rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-left max-w-md ${className}`}
      >
        <p className="text-xs font-semibold text-amber-100/95">Before you leave — guest save tips</p>
        <ul className="mt-2 space-y-1 text-[11px] text-white/55 leading-relaxed list-disc pl-4">
          <li>
            Tap <strong className="text-amber-200/90">SAVE $BONGA</strong> to bank this win (unlocks after{' '}
            {SAVE_AFTER_WINS} total wins).
          </li>
          <li>Your vault stays on <strong className="text-amber-200/90">this device &amp; browser</strong> — not
            tied to your IP.</li>
          <li>Avoid incognito and clearing site data, or progress can reset.</li>
        </ul>
        <p className="mt-2 text-[10px] text-white/40">
          At {VAULT_GATE.toLocaleString()} vault $BONGA, connect a wallet to withdraw on Solana.{' '}
          <Link href="/vault" className="text-orange-300/80 underline hover:text-orange-200">
            Vault guide
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-600/5 p-5 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl shrink-0" aria-hidden>
          👛
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-amber-100">Guest mode — don&apos;t lose your $BONGA</h3>
          <p className="text-xs text-white/55 mt-1 leading-relaxed">
            Your vault is stored in <strong className="text-white/75">this browser only</strong>. GrokSight does not
            remember guests by IP address.
          </p>
          <ul className="mt-3 space-y-1.5 text-xs text-white/60 leading-relaxed list-disc pl-4">
            <li>Return on the <strong className="text-white/75">same device &amp; browser</strong> (Chrome, Safari, etc.)</li>
            <li>Skip private/incognito windows — they use separate storage</li>
            <li>Don&apos;t clear cookies or site data for groksight.com</li>
            <li>
              After each win, tap <strong className="text-amber-200/90">SAVE $BONGA</strong> once you have{' '}
              {SAVE_AFTER_WINS}+ wins
            </li>
            <li>
              Connect Phantom or Solflare at {VAULT_GATE.toLocaleString()} vault $BONGA to move tokens on-chain
            </li>
          </ul>
          <p className="mt-3 text-[11px] text-white/40">
            <Link href="/vault" className="text-orange-300/90 underline hover:text-orange-200">
              Open vault dashboard →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}