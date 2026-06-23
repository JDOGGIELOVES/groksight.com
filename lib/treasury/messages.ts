import bs58 from 'bs58';
import nacl from 'tweetnacl';
import { TREASURY_CLAIM_DOMAIN } from './config';

export const MESSAGE_VERSION = 'v1';
export const SIGNED_PAYLOAD_DOMAIN = `${TREASURY_CLAIM_DOMAIN} ${MESSAGE_VERSION}`;

export function buildClaimMessage(params: {
  wallet: string;
  amount: number;
  score: number;
  vaultBalance: number;
  totalWins: number;
  date: string;
  nonce: string;
  expiresAt: string;
}): string {
  return [
    SIGNED_PAYLOAD_DOMAIN,
    'Action: Claim',
    `Wallet: ${params.wallet}`,
    `Amount: ${params.amount}`,
    `Score: ${params.score}`,
    `VaultBalance: ${params.vaultBalance}`,
    `TotalWins: ${params.totalWins}`,
    `Date: ${params.date}`,
    `Nonce: ${params.nonce}`,
    `Expires: ${params.expiresAt}`,
  ].join('\n');
}

export function verifyClaimSignature(params: {
  wallet: string;
  amount: number;
  score: number;
  vaultBalance: number;
  totalWins: number;
  date: string;
  nonce: string;
  expiresAt: string;
  signatureBase58: string;
}): boolean {
  const message = buildClaimMessage({
    wallet: params.wallet,
    amount: params.amount,
    score: params.score,
    vaultBalance: params.vaultBalance,
    totalWins: params.totalWins,
    date: params.date,
    nonce: params.nonce,
    expiresAt: params.expiresAt,
  });

  let publicKeyBytes: Uint8Array;
  let signatureBytes: Uint8Array;
  try {
    publicKeyBytes = bs58.decode(params.wallet);
    signatureBytes = bs58.decode(params.signatureBase58);
  } catch {
    return false;
  }

  if (signatureBytes.length !== 64) return false;

  return nacl.sign.detached.verify(
    new TextEncoder().encode(message),
    signatureBytes,
    publicKeyBytes
  );
}

export function utcDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function generateNonce(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}