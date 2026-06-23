import {
  buildClaimMessage,
  generateNonce,
  utcDateString,
} from '@/lib/treasury/messages';

export interface SignedClaimPayload {
  message: string;
  nonce: string;
  expiresAt: string;
  date: string;
}

export function buildSignedClaimPayload(params: {
  walletAddress: string;
  claimAmount: number;
  score: number;
  vaultBalance: number;
  totalWins: number;
}): SignedClaimPayload {
  const nonce = generateNonce();
  const date = utcDateString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  const message = buildClaimMessage({
    wallet: params.walletAddress,
    amount: params.claimAmount,
    score: params.score,
    vaultBalance: params.vaultBalance,
    totalWins: params.totalWins,
    date,
    nonce,
    expiresAt,
  });

  return { message, nonce, expiresAt, date };
}