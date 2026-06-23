import { PublicKey } from '@solana/web3.js';
import {
  BONGA_DECIMALS,
  BONGA_MINT_ADDRESS,
  TREASURY_PUBLIC_KEY,
} from '@/lib/wallet/config';

export const TREASURY_CLAIM_DOMAIN = 'GrokSight Memory';

/** Minimum local vault balance before on-chain withdrawal is allowed */
export const MIN_VAULT_FOR_ONCHAIN_CLAIM = Number(
  process.env.MIN_VAULT_FOR_ONCHAIN_CLAIM ?? '5000'
);

export const MAX_WALLET_CLAIMS_PER_24H = 3;
export const MIN_MATCHES_BEFORE_CLAIM = 20;
export const MIN_SCORE_FOR_CLAIM = 60;
export const CLAIM_COOLDOWN_MS = 30 * 60 * 1000;

export function previewClaimAmount(score: number): number {
  return Math.floor(score / 3) + 25;
}

/** Upper bound for vault balance given wins (matches client anti-tamper) */
export function maxVaultFromWins(totalWins: number, perfectGames = 0): number {
  return 1247 + totalWins * 120 + perfectGames * 40;
}

export function getTreasuryMint(): PublicKey {
  return new PublicKey(process.env.BONGA_MINT_ADDRESS ?? BONGA_MINT_ADDRESS);
}

export function getTreasuryPublicKey(): PublicKey {
  return new PublicKey(
    process.env.TREASURY_PUBLIC_KEY ??
      process.env.NEXT_PUBLIC_TREASURY_PUBLIC_KEY ??
      TREASURY_PUBLIC_KEY
  );
}

export interface PublicTreasuryInfo {
  treasury: string;
  mint: string;
  decimals: number;
  network: string;
  minVaultForClaim: number;
  payoutsEnabled: boolean;
  payoutsBlockedReason?: string;
}