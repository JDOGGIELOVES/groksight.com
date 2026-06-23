import {
  createAssociatedTokenAccountIdempotentInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import {
  Connection,
  PublicKey,
  Transaction,
  type TransactionSignature,
} from '@solana/web3.js';
import { BONGA_DECIMALS, BONGA_MINT_ADDRESS, isBongaMintConfigured } from './config';

export function getBongaMint(override?: string): PublicKey | null {
  const addr = override ?? BONGA_MINT_ADDRESS;
  if (!addr || addr.length < 32) return null;
  try {
    return new PublicKey(addr);
  } catch {
    return null;
  }
}

export function getPlayerAta(player: PublicKey, mint?: PublicKey): PublicKey | null {
  const m = mint ?? getBongaMint();
  if (!m) return null;
  return getAssociatedTokenAddressSync(m, player, false, TOKEN_PROGRAM_ID);
}

export function getTreasuryAta(treasury: PublicKey, mint?: PublicKey): PublicKey | null {
  const m = mint ?? getBongaMint();
  if (!m) return null;
  return getAssociatedTokenAddressSync(m, treasury, false, TOKEN_PROGRAM_ID);
}

/** On-chain $BONGA balance (UI amount) */
export async function fetchOnChainBongaBalance(
  connection: Connection,
  owner: PublicKey
): Promise<number | null> {
  const ata = getPlayerAta(owner);
  const mint = getBongaMint();
  if (!ata || !mint) return null;

  try {
    const balance = await connection.getTokenAccountBalance(ata, 'confirmed');
    return Number(balance.value.uiAmount ?? 0);
  } catch {
    return 0;
  }
}

export function toTokenBaseUnits(uiAmount: number): bigint {
  return BigInt(Math.max(1, Math.floor(uiAmount * 10 ** BONGA_DECIMALS)));
}

/**
 * Client fallback: register player's BONGA ATA (player pays fee + rent).
 * Used when treasury API is not configured.
 */
export function buildAtaSetupTransaction(player: PublicKey): Transaction | null {
  const mint = getBongaMint();
  if (!mint) return null;

  const playerAta = getAssociatedTokenAddressSync(mint, player, false, TOKEN_PROGRAM_ID);
  const tx = new Transaction().add(
    createAssociatedTokenAccountIdempotentInstruction(
      player,
      playerAta,
      player,
      mint,
      TOKEN_PROGRAM_ID
    )
  );
  return tx;
}

/**
 * Deserialize a partially-signed claim transaction from the API.
 */
export function deserializeTransaction(base64: string): Transaction {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return Transaction.from(bytes);
}

export async function confirmAndSend(
  connection: Connection,
  sendTransaction: (
    transaction: Transaction,
    connection: Connection,
    options?: { skipPreflight?: boolean }
  ) => Promise<TransactionSignature>,
  transaction: Transaction
): Promise<string> {
  const signature = await sendTransaction(transaction, connection);
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
  await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed');
  return signature;
}

/** Build treasury → player SPL transfer (server-side partial sign). */
export function buildTreasuryToPlayerTransfer(
  treasury: PublicKey,
  player: PublicKey,
  uiAmount: number,
  mintOverride?: string
): { transaction: Transaction; treasuryAta: PublicKey; playerAta: PublicKey } | null {
  const mint = getBongaMint(mintOverride);
  if (!mint) return null;

  const treasuryAta = getAssociatedTokenAddressSync(mint, treasury, false, TOKEN_PROGRAM_ID);
  const playerAta = getAssociatedTokenAddressSync(mint, player, false, TOKEN_PROGRAM_ID);
  const amount = toTokenBaseUnits(uiAmount);

  const tx = new Transaction().add(
    createTransferCheckedInstruction(
      treasuryAta,
      mint,
      playerAta,
      treasury,
      amount,
      BONGA_DECIMALS,
      [],
      TOKEN_PROGRAM_ID
    )
  );

  return { transaction: tx, treasuryAta, playerAta };
}