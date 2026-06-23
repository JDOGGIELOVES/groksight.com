import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddressSync, TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { WALLET_ENDPOINT } from '@/lib/wallet/config';
import { getTreasuryMint, getTreasuryPublicKey } from './config';

export interface TreasuryBalances {
  treasury: string;
  mint: string;
  sol: number;
  bonga: number;
  fetchedAt: string;
}

export async function fetchTreasuryBalances(
  endpoint = WALLET_ENDPOINT
): Promise<TreasuryBalances> {
  const connection = new Connection(endpoint, 'confirmed');
  const treasury = getTreasuryPublicKey();
  const mint = getTreasuryMint();
  const treasuryAta = getAssociatedTokenAddressSync(mint, treasury, false, TOKEN_PROGRAM_ID);

  const [solLamports, tokenBalance] = await Promise.all([
    connection.getBalance(treasury, 'confirmed'),
    connection.getTokenAccountBalance(treasuryAta, 'confirmed').catch(() => null),
  ]);

  const bonga = Number(tokenBalance?.value.uiAmount ?? 0);

  return {
    treasury: treasury.toBase58(),
    mint: mint.toBase58(),
    sol: solLamports / LAMPORTS_PER_SOL,
    bonga,
    fetchedAt: new Date().toISOString(),
  };
}