import { Keypair, PublicKey } from '@solana/web3.js';
import { NextResponse } from 'next/server';
import {
  MIN_MATCHES_BEFORE_CLAIM,
  MIN_SCORE_FOR_CLAIM,
  MIN_VAULT_FOR_ONCHAIN_CLAIM,
  getTreasuryMint,
  maxVaultFromWins,
  previewClaimAmount,
} from '@/lib/treasury/config';
import { verifyClaimSignature, utcDateString } from '@/lib/treasury/messages';
import { consumeNonce } from '@/lib/treasury/nonce-store';
import { recordPayoutAttempt, treasuryPayoutsAllowed, treasuryPayoutsBlockedReason } from '@/lib/treasury/payout-guard';
import { buildAndPartialSignTreasuryClaim } from '@/lib/treasury/transfer';
import { WALLET_ENDPOINT } from '@/lib/wallet/config';
import { parseSecretKey } from '@/lib/wallet/parseSecretKey';
import { Connection } from '@solana/web3.js';

interface ClaimBody {
  walletAddress?: string;
  claimAmount?: number;
  score?: number;
  vaultBalance?: number;
  totalWins?: number;
  perfectGames?: number;
  signature?: string;
  nonce?: string;
  expiresAt?: string;
  date?: string;
}

function parseExpiresAt(expiresAt: string): number | null {
  const ms = Date.parse(expiresAt);
  return Number.isNaN(ms) ? null : ms;
}

export async function POST(request: Request) {
  try {
    if (!treasuryPayoutsAllowed()) {
      return NextResponse.json({
        ok: false,
        mode: 'paused' as const,
        error: treasuryPayoutsBlockedReason() ?? 'Claims are paused.',
      }, { status: 503 });
    }

    const body = (await request.json()) as ClaimBody;
    const walletAddress = body.walletAddress?.trim();
    const score = Math.floor(Number(body.score ?? 0));
    const vaultBalance = Math.floor(Number(body.vaultBalance ?? 0));
    const totalWins = Math.floor(Number(body.totalWins ?? 0));
    const perfectGames = Math.floor(Number(body.perfectGames ?? 0));
    const claimAmount = Math.floor(Number(body.claimAmount ?? 0));
    const signature = body.signature?.trim();
    const nonce = body.nonce?.trim();
    const expiresAt = body.expiresAt?.trim();
    const date = body.date?.trim() ?? utcDateString();

    if (!walletAddress || !signature || !nonce || !expiresAt) {
      return NextResponse.json({ ok: false, error: 'Missing wallet signature or claim metadata.' }, { status: 400 });
    }

    const expiresMs = parseExpiresAt(expiresAt);
    const now = Date.now();
    if (!expiresMs || expiresMs < now - 5 * 60 * 1000 || expiresMs > now + 48 * 60 * 60 * 1000) {
      return NextResponse.json({ ok: false, error: 'Claim signature expired or invalid.' }, { status: 400 });
    }

    if (date !== utcDateString()) {
      return NextResponse.json({ ok: false, error: 'Claim date must be today (UTC).' }, { status: 400 });
    }

    if (score <= MIN_SCORE_FOR_CLAIM) {
      return NextResponse.json({ ok: false, error: 'Score too low for this claim.' }, { status: 400 });
    }

    if (totalWins < MIN_MATCHES_BEFORE_CLAIM) {
      return NextResponse.json({
        ok: false,
        error: `Play ${MIN_MATCHES_BEFORE_CLAIM - totalWins} more matches before wallet claims unlock.`,
      }, { status: 400 });
    }

    if (vaultBalance < MIN_VAULT_FOR_ONCHAIN_CLAIM) {
      return NextResponse.json({
        ok: false,
        error: `Vault needs at least ${MIN_VAULT_FOR_ONCHAIN_CLAIM.toLocaleString()} $BONGA before on-chain claims unlock.`,
      }, { status: 400 });
    }

    const expectedAmount = previewClaimAmount(score);
    if (claimAmount !== expectedAmount) {
      return NextResponse.json({ ok: false, error: 'Claim amount does not match verified score.' }, { status: 400 });
    }

    if (claimAmount > vaultBalance) {
      return NextResponse.json({ ok: false, error: 'Claim amount exceeds your vault balance.' }, { status: 400 });
    }

    const maxVault = maxVaultFromWins(totalWins, perfectGames);
    if (vaultBalance > maxVault) {
      return NextResponse.json({ ok: false, error: 'Vault balance failed integrity check.' }, { status: 400 });
    }

    const sigOk = verifyClaimSignature({
      wallet: walletAddress,
      amount: claimAmount,
      score,
      vaultBalance,
      totalWins,
      date,
      nonce,
      expiresAt,
      signatureBase58: signature,
    });
    if (!sigOk) {
      return NextResponse.json({ ok: false, error: 'Invalid wallet signature.' }, { status: 401 });
    }

    if (!consumeNonce(walletAddress, nonce, date)) {
      return NextResponse.json({ ok: false, error: 'Nonce already used — request a fresh claim.' }, { status: 409 });
    }

    const secretRaw =
      process.env.BONGA_TREASURY_SECRET_KEY ?? process.env.TREASURY_PRIVATE_KEY;
    if (!secretRaw) {
      return NextResponse.json({
        ok: false,
        mode: 'unconfigured' as const,
        error: 'Treasury not configured.',
      });
    }

    const secret = parseSecretKey(secretRaw);
    if (!secret) {
      return NextResponse.json({ ok: false, error: 'Invalid treasury key configuration.' }, { status: 500 });
    }

    const treasury = Keypair.fromSecretKey(secret);
    const player = new PublicKey(walletAddress);
    const mint = getTreasuryMint();
    const connection = new Connection(WALLET_ENDPOINT, 'confirmed');

    recordPayoutAttempt();

    const built = await buildAndPartialSignTreasuryClaim({
      connection,
      treasuryKeypair: treasury,
      player,
      claimAmount,
      mint,
    });

    return NextResponse.json({
      ok: true,
      mode: 'spl-treasury' as const,
      transaction: Buffer.from(
        built.transaction.serialize({ requireAllSignatures: false })
      ).toString('base64'),
      claimAmount,
      treasury: treasury.publicKey.toBase58(),
      vaultDeducted: claimAmount,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Claim build failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}