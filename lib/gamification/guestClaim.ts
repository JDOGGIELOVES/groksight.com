import { checkForSuspiciousActivity, SUSPICIOUS_ACTIVITY_MESSAGE } from './gameHistory';
import { SECURITY_LIMITS } from './security';
import { loadGamificationState, saveGamificationState } from './storage';
import { previewClaimAmount } from './walletClaim';

export interface GuestClaimResult {
  ok: boolean;
  claimAmount?: number;
  error?: string;
}

/** Local vault credit — no on-chain transaction (guest mode) */
export function executeGuestClaim(score: number): GuestClaimResult {
  const state = loadGamificationState();

  if (state.totalWins < SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM) {
    return {
      ok: false,
      error: `Play ${SECURITY_LIMITS.MIN_MATCHES_BEFORE_CLAIM - state.totalWins} more matches to unlock vault claims.`,
    };
  }

  if (checkForSuspiciousActivity()) {
    return { ok: false, error: SUSPICIOUS_ACTIVITY_MESSAGE };
  }

  const claimAmount = previewClaimAmount(score);
  if (score <= 60 || claimAmount <= 0) {
    return { ok: false, error: 'Score too low to claim rewards.' };
  }

  state.bongaBalance += claimAmount;
  saveGamificationState(state);
  return { ok: true, claimAmount };
}