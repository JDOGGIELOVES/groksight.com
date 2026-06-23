import type { GamificationState } from './types';

const EVENTS_KEY = 'gs-burn-events-v1';
const SHOP_BURN_RATE = 0.07;
const MAX_EVENTS = 50;

export interface BurnEvent {
  id: string;
  amount: number;
  itemName: string;
  itemId: string;
  price: number;
  timestamp: number;
}

function loadEvents(): BurnEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
    return Array.isArray(raw) ? (raw as BurnEvent[]) : [];
  } catch {
    return [];
  }
}

function saveEvents(events: BurnEvent[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events.slice(0, MAX_EVENTS)));
}

export function recordBurnEvent(event: Omit<BurnEvent, 'id' | 'timestamp'> & { timestamp?: number }): BurnEvent {
  const entry: BurnEvent = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: event.timestamp ?? Date.now(),
    amount: event.amount,
    itemName: event.itemName,
    itemId: event.itemId,
    price: event.price,
  };
  const events = loadEvents();
  events.unshift(entry);
  saveEvents(events);
  return entry;
}

export function getBurnEvents(): BurnEvent[] {
  return loadEvents();
}

export function sumBurnEvents(): number {
  return getBurnEvents().reduce((sum, event) => sum + event.amount, 0);
}

/** Backfill personal burn totals when events or spend exist but bongaBurned was never saved. */
export function reconcileBurnTotals(state: GamificationState): boolean {
  const fromEvents = sumBurnEvents();
  if (fromEvents > state.bongaBurned) {
    state.bongaBurned = fromEvents;
    return true;
  }

  if (state.bongaBurned === 0 && state.bongaSpent > 0) {
    const estimated = Math.max(1, Math.floor(state.bongaSpent * SHOP_BURN_RATE));
    if (estimated > state.bongaBurned) {
      state.bongaBurned = estimated;
      return true;
    }
  }

  return false;
}

export function clearBurnEvents(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(EVENTS_KEY);
}

/** Report burn to community forge API (best-effort). */
export async function reportCommunityBurn(amount: number): Promise<void> {
  if (amount <= 0 || typeof fetch === 'undefined') return;
  try {
    await fetch('/api/burn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount }),
    });
  } catch {
    // non-blocking
  }
}

export async function fetchCommunityBurnStats(): Promise<{
  communityBurned: number;
  forgePurchases: number;
  fetchedAt: string;
} | null> {
  try {
    const res = await fetch('/api/burn', { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as {
      communityBurned: number;
      forgePurchases: number;
      fetchedAt: string;
    };
  } catch {
    return null;
  }
}