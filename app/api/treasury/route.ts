import { NextResponse } from 'next/server';
import { fetchTreasuryBalances } from '@/lib/treasury/balances';
import { MIN_VAULT_FOR_ONCHAIN_CLAIM, type PublicTreasuryInfo } from '@/lib/treasury/config';
import { BONGA_DECIMALS } from '@/lib/wallet/config';
import { treasuryPayoutsAllowed, treasuryPayoutsBlockedReason } from '@/lib/treasury/payout-guard';
import { WALLET_NETWORK } from '@/lib/wallet/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const balances = await fetchTreasuryBalances();
    const info: PublicTreasuryInfo = {
      treasury: balances.treasury,
      mint: balances.mint,
      decimals: BONGA_DECIMALS,
      network: String(WALLET_NETWORK),
      minVaultForClaim: MIN_VAULT_FOR_ONCHAIN_CLAIM,
      payoutsEnabled: treasuryPayoutsAllowed(),
      payoutsBlockedReason: treasuryPayoutsBlockedReason(),
    };

    return NextResponse.json({ ok: true, ...balances, ...info });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Treasury fetch failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}