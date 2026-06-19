import { Connection, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { loadGamificationState, saveGamificationState } from './storage';
import {
  getWalletClaimStatus,
  recordWalletClaim,
  type WalletClaimStatus,
} from './security';

export interface ExecuteWalletClaimParams {
  walletAddress: string;
  totalWins: number;
  score: number;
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
}

/** Minimum demo transfer — player pays Solana network fee via Phantom */
const MIN_CLAIM_LAMPORTS = 1;

export function previewClaimAmount(score: number): number {
  return Math.floor(score / 3) + 25;
}

export async function executeWalletClaim(
  params: ExecuteWalletClaimParams
): Promise<ExecuteWalletClaimResult> {
  const status = getWalletClaimStatus(params.walletAddress, params.totalWins);
  if (!status.allowed) {
    return { ok: false, status, error: status.reason };
  }

  const claimAmount = previewClaimAmount(params.score);
  if (claimAmount <= 0) {
    return { ok: false, status, error: 'Score too low to claim rewards.' };
  }

  const fromPubkey = new PublicKey(params.walletAddress);
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey,
      toPubkey: new PublicKey('11111111111111111111111111111111'),
      lamports: Math.max(MIN_CLAIM_LAMPORTS, Math.floor(claimAmount * 0.001 * LAMPORTS_PER_SOL)),
    })
  );

  const { blockhash, lastValidBlockHeight } = await params.connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = fromPubkey;

  try {
    let signature: string;
    if (params.sendTransaction) {
      signature = await params.sendTransaction(transaction, params.connection);
      await params.connection.confirmTransaction(
        { signature, blockhash, lastValidBlockHeight },
        'confirmed'
      );
    } else {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      signature = 'demo-local';
    }

    recordWalletClaim(params.walletAddress);
    const state = loadGamificationState();
    state.bongaBalance += claimAmount;
    saveGamificationState(state);
    return { ok: true, claimAmount, signature, status };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Wallet rejected or network issue.';
    return { ok: false, status, error: message };
  }
}

export { getWalletClaimStatus, type WalletClaimStatus };