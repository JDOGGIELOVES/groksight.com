import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  createTransferCheckedInstruction,
  getAccount,
  getAssociatedTokenAddressSync,
  TokenAccountNotFoundError,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  type TransactionInstruction,
} from '@solana/web3.js';
import { BONGA_DECIMALS } from '@/lib/wallet/config';

function toTokenBaseUnits(uiAmount: number): bigint {
  return BigInt(Math.max(1, Math.floor(uiAmount * 10 ** BONGA_DECIMALS)));
}

function checkTxSafety(
  tx: Transaction,
  treasuryPubkey: PublicKey,
  expectedTreasuryAta: PublicKey,
  expectedRecipientAta: PublicKey,
  mint: PublicKey
): { shouldBlock: boolean; message?: string } {
  if (tx.instructions.length !== 1) {
    return { shouldBlock: true, message: 'Treasury tx must contain exactly one transfer instruction.' };
  }

  const ix: TransactionInstruction = tx.instructions[0];
  if (!ix.programId.equals(TOKEN_PROGRAM_ID)) {
    return { shouldBlock: true, message: 'Only SPL Token transfers are allowed from treasury.' };
  }

  const data = ix.data;
  if (!data || data.length < 9 || data[0] !== 12) {
    return { shouldBlock: true, message: 'Instruction must be transferChecked.' };
  }

  const keys = ix.keys;
  if (keys.length < 4) {
    return { shouldBlock: true, message: 'Invalid transferChecked accounts.' };
  }

  if (!keys[0].pubkey.equals(expectedTreasuryAta)) {
    return { shouldBlock: true, message: 'Source must be treasury ATA.' };
  }
  if (!keys[1].pubkey.equals(mint)) {
    return { shouldBlock: true, message: 'Mint mismatch.' };
  }
  if (!keys[2].pubkey.equals(expectedRecipientAta)) {
    return { shouldBlock: true, message: 'Destination must be player ATA.' };
  }
  if (!keys[3].pubkey.equals(treasuryPubkey)) {
    return { shouldBlock: true, message: 'Treasury must sign the transfer.' };
  }

  for (const instruction of tx.instructions) {
    if (instruction.programId.equals(SystemProgram.programId)) {
      const d = instruction.data;
      if (d?.length && d[0] === 0) {
        return { shouldBlock: true, message: 'SystemProgram createAccount blocked.' };
      }
    }
    if (instruction.programId.equals(ASSOCIATED_TOKEN_PROGRAM_ID)) {
      if (instruction.keys.length > 0 && instruction.keys[0].pubkey.equals(treasuryPubkey)) {
        return { shouldBlock: true, message: 'Treasury cannot pay ATA creation rent.' };
      }
    }
  }

  return { shouldBlock: false };
}

export async function recipientAtaExists(
  connection: Connection,
  recipientAta: PublicKey
): Promise<boolean> {
  try {
    await getAccount(connection, recipientAta);
    return true;
  } catch (err) {
    if (err instanceof TokenAccountNotFoundError) return false;
    throw err;
  }
}

/** Build transfer-only tx — treasury never creates ATAs or pays rent. */
export function buildTreasuryTransferOnly(
  treasury: PublicKey,
  player: PublicKey,
  uiAmount: number,
  mint: PublicKey
): { transaction: Transaction; treasuryAta: PublicKey; playerAta: PublicKey } {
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

export async function buildAndPartialSignTreasuryClaim(params: {
  connection: Connection;
  treasuryKeypair: Keypair;
  player: PublicKey;
  claimAmount: number;
  mint: PublicKey;
}): Promise<{ transaction: Transaction; treasuryAta: PublicKey; playerAta: PublicKey }> {
  const { connection, treasuryKeypair, player, claimAmount, mint } = params;
  const built = buildTreasuryTransferOnly(
    treasuryKeypair.publicKey,
    player,
    claimAmount,
    mint
  );

  const ataOk = await recipientAtaExists(connection, built.playerAta);
  if (!ataOk) {
    throw new Error(
      'Your $BONGA token account is not set up yet. Create it from your wallet first (~0.002 SOL rent). The treasury never pays account creation fees.'
    );
  }

  const safety = checkTxSafety(
    built.transaction,
    treasuryKeypair.publicKey,
    built.treasuryAta,
    built.playerAta,
    mint
  );
  if (safety.shouldBlock) {
    throw new Error(safety.message ?? 'Treasury safety check failed.');
  }

  const { blockhash } = await connection.getLatestBlockhash('confirmed');
  built.transaction.recentBlockhash = blockhash;
  built.transaction.feePayer = player;
  built.transaction.partialSign(treasuryKeypair);

  const sim = await connection.simulateTransaction(built.transaction);
  if (sim.value.err) {
    throw new Error('Claim simulation failed. Check treasury balance and try again.');
  }

  return built;
}