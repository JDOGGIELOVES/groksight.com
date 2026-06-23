import { PublicKey, Transaction } from '@solana/web3.js';
import type { Connection } from '@solana/web3.js';
import bs58 from 'bs58';
import { previewClaimAmount } from '@/lib/treasury/config';
import { checkForSuspiciousActivity, SUSPICIOUS_ACTIVITY_MESSAGE } from './gameHistory';
import {
  buildAtaSetupTransaction,
  confirmAndSend,
  deserializeTransaction,
} from '@/lib/wallet/bongaSpl';
import { isBongaMintConfigured } from '@/lib/wallet/config';
import { loadGamificationState, saveGamificationState } from './storage';
import {
  getWalletClaimStatus,
  recordWalletClaim,
  type WalletClaimStatus,
} from './security';
import { buildSignedClaimPayload } from './walletClaimSign';

export interface ExecuteWalletClaimParams {
  walletAddress: string;
  totalWins: number;
  perfectGames: number;
  vaultBalance: number;
  score: number;
  signMessage?: (message: Uint8Array) => Promise<Uint8Array>;
  sendTransaction?: (
    transaction: Transaction,
    connection: Connection,
    options?: { skipPreflight?: boolean }
  ) => Promise<string>;
  connection: Connection;
}

export interface ExecuteWalletClaimResult {
  ok: boolean;
  claimAmount?: number;
  signature?: string;
  status?: WalletClaimStatus;
  error?: string;
  mode?: 'spl-treasury' | 'spl-ata-setup';
}

export { previewClaimAmount };

async function requestTreasuryClaimTx(params: {
  walletAddress: string;
  claimAmount: number;
  score: number;
  vaultBalance: number;
  totalWins: number;
  perfectGames: number;
  signature: string;
  nonce: string;
  expiresAt: string;
  date: string;
}): Promise<
  | { ok: true; transaction: string; mode: 'spl-treasury' }
  | { ok: false; mode: 'unconfigured' | 'paused' | 'error'; error?: string }
> {
  try {
    const res = await fetch('/api/wallet/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        walletAddress: params.walletAddress,
        claimAmount: params.claimAmount,
        score: params.score,
        vaultBalance: params.vaultBalance,
        totalWins: params.totalWins,
        perfectGames: params.perfectGames,
        signature: params.signature,
        nonce: params.nonce,
        expiresAt: params.expiresAt,
        date: params.date,
      }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      mode?: string;
      transaction?: string;
      error?: string;
    };

    if (data.ok && data.transaction) {
      return { ok: true, transaction: data.transaction, mode: 'spl-treasury' };
    }
    if (data.mode === 'unconfigured') {
      return { ok: false, mode: 'unconfigured' };
    }
    if (data.mode === 'paused') {
      return { ok: false, mode: 'paused', error: data.error };
    }
    return { ok: false, mode: 'error', error: data.error ?? 'Treasury claim unavailable' };
  } catch {
    return { ok: false, mode: 'error', error: 'Could not reach claim service.' };
  }
}

export async function executeWalletClaim(
  params: ExecuteWalletClaimParams
): Promise<ExecuteWalletClaimResult> {
  if (checkForSuspiciousActivity()) {
    return { ok: false, error: SUSPICIOUS_ACTIVITY_MESSAGE };
  }

  const status = getWalletClaimStatus(
    params.walletAddress,
    params.totalWins,
    params.vaultBalance
  );
  if (!status.allowed) {
    return { ok: false, status, error: status.reason };
  }

  const claimAmount = previewClaimAmount(params.score);
  if (claimAmount <= 0 || params.score <= 60) {
    return { ok: false, status, error: 'Score too low to claim rewards.' };
  }

  if (claimAmount > params.vaultBalance) {
    return { ok: false, status, error: 'Claim amount exceeds your vault balance.' };
  }

  if (!params.sendTransaction) {
    return { ok: false, status, error: 'Wallet cannot sign transactions.' };
  }

  if (!params.signMessage) {
    return {
      ok: false,
      status,
      error: 'Wallet must sign the claim message. Try Phantom or Solflare.',
    };
  }

  const player = new PublicKey(params.walletAddress);

  try {
    const payload = buildSignedClaimPayload({
      walletAddress: params.walletAddress,
      claimAmount,
      score: params.score,
      vaultBalance: params.vaultBalance,
      totalWins: params.totalWins,
    });

    const signed = await params.signMessage(new TextEncoder().encode(payload.message));
    const claimSignature = bs58.encode(signed);

    const treasuryRes = await requestTreasuryClaimTx({
      walletAddress: params.walletAddress,
      claimAmount,
      score: params.score,
      vaultBalance: params.vaultBalance,
      totalWins: params.totalWins,
      perfectGames: params.perfectGames,
      signature: claimSignature,
      nonce: payload.nonce,
      expiresAt: payload.expiresAt,
      date: payload.date,
    });

    if (!treasuryRes.ok) {
      if (
        treasuryRes.error?.includes('token account is not set up') &&
        isBongaMintConfigured()
      ) {
        const ataTx = buildAtaSetupTransaction(player);
        if (!ataTx) {
          return { ok: false, status, error: treasuryRes.error };
        }
        const { blockhash } = await params.connection.getLatestBlockhash('confirmed');
        ataTx.recentBlockhash = blockhash;
        ataTx.feePayer = player;
        const sig = await confirmAndSend(params.connection, params.sendTransaction, ataTx);
        return {
          ok: false,
          status,
          mode: 'spl-ata-setup',
          signature: sig,
          error:
            'Created your $BONGA account. You paid the SOL rent — try claiming again.',
        };
      }

      return {
        ok: false,
        status,
        error:
          treasuryRes.error ??
          'On-chain treasury not configured. Play in Guest Mode or contact support.',
      };
    }

    const transaction = deserializeTransaction(treasuryRes.transaction);
    if (!transaction.recentBlockhash) {
      const { blockhash } = await params.connection.getLatestBlockhash('confirmed');
      transaction.recentBlockhash = blockhash;
      if (!transaction.feePayer) transaction.feePayer = player;
    }

    const signature = await confirmAndSend(
      params.connection,
      params.sendTransaction,
      transaction
    );

    recordWalletClaim(params.walletAddress);
    const state = loadGamificationState();
    state.bongaBalance = Math.max(0, state.bongaBalance - claimAmount);
    saveGamificationState(state);

    return { ok: true, claimAmount, signature, status, mode: 'spl-treasury' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Wallet rejected or network issue.';
    return { ok: false, status, error: message };
  }
}

export { getWalletClaimStatus, type WalletClaimStatus };