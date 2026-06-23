/**
 * GrokSight — Shop burn events + community forge API (mirrors lib/gamification/burnLedger.ts)
 */
const BurnLedger = (() => {
  const EVENTS_KEY = 'gs-burn-events-v1';
  const MAX_EVENTS = 50;
  const BURN_RATE = 0.07;

  function loadEvents() {
    try {
      const raw = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveEvents(events) {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events.slice(0, MAX_EVENTS)));
  }

  function recordBurnEvent(event) {
    const entry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: event.timestamp || Date.now(),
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

  function sumBurnEvents() {
    return loadEvents().reduce((sum, event) => sum + (event.amount || 0), 0);
  }

  function reconcileBurnTotals(state) {
    const fromEvents = sumBurnEvents();
    if (fromEvents > (state.bongaBurned || 0)) {
      state.bongaBurned = fromEvents;
      return true;
    }
    if (!(state.bongaBurned || 0) && (state.bongaSpent || 0) > 0) {
      const estimated = Math.max(1, Math.floor(state.bongaSpent * BURN_RATE));
      if (estimated > (state.bongaBurned || 0)) {
        state.bongaBurned = estimated;
        return true;
      }
    }
    return false;
  }

  function reportCommunityBurn(amount) {
    if (amount <= 0 || typeof fetch === 'undefined') return Promise.resolve();
    return fetch('/api/burn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount }),
    }).catch(() => {});
  }

  function fetchCommunityBurnStats() {
    if (typeof fetch === 'undefined') return Promise.resolve(null);
    return fetch('/api/burn', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
  }

  return {
    recordBurnEvent,
    sumBurnEvents,
    reconcileBurnTotals,
    reportCommunityBurn,
    fetchCommunityBurnStats,
  };
})();