/**
 * GrokSight Farm — $BONGA Shop (shared gs-gamification storage)
 */
const BongaShop = (() => {
  const BURN_RATE = 0.07;

  const CATALOG = [
    { id: 'nft-genesis', cat: 'nft', name: 'BONGA Genesis #001', price: 2500, icon: '🪙', mint: 'BongaGenesis001' },
    { id: 'nft-cosmic', cat: 'nft', name: 'Cosmic BONGA #042', price: 1800, icon: '🌌', mint: 'BongaCosmic042' },
    { id: 'back-prism', cat: 'card_back', name: 'Prism Shard', price: 800, icon: '💎', back: 'prism' },
    { id: 'back-plasma', cat: 'card_back', name: 'Plasma Grid', price: 1200, icon: '⚡', back: 'plasma' },
    { id: 'anim-confetti', cat: 'animation', name: 'Confetti Burst', price: 600, icon: '🎉', anim: 'confetti' },
    { id: 'boost-score-5', cat: 'booster', name: 'Score Surge ×5', price: 400, icon: '📈', consumable: true,
      booster: { scoreGames: 5, scoreMultiplier: 1.5 } },
    { id: 'theme-safari', cat: 'theme', name: 'Jungle Safari', price: 1200, icon: '🦁', theme: 'safari' },
  ];

  function burn(price) {
    return Math.max(1, Math.floor(price * BURN_RATE));
  }

  function owned(item, s) {
    if (item.mint) return (s.ownedNftIds || []).indexOf(item.mint) !== -1;
    if (item.back) return s.unlockedCardBacks.indexOf(item.back) !== -1;
    if (item.anim) return (s.unlockedWinAnimations || []).indexOf(item.anim) !== -1;
    if (item.theme) return (s.unlockedThemes || []).indexOf(item.theme) !== -1;
    return false;
  }

  function purchase(itemId) {
    const item = CATALOG.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Not found' };
    const s = Gamification.loadState();
    if (!item.consumable && owned(item, s)) return { ok: false, error: 'Already owned' };
    if (s.bongaBalance < item.price) return { ok: false, error: 'Insufficient $BONGA' };

    s.bongaBalance -= item.price;
    s.bongaSpent = (s.bongaSpent || 0) + item.price;
    s.bongaBurned = (s.bongaBurned || 0) + burn(item.price);

    if (item.mint) {
      s.ownedNftIds = s.ownedNftIds || [];
      if (s.ownedNftIds.indexOf(item.mint) === -1) s.ownedNftIds.push(item.mint);
    }
    if (item.back) {
      if (s.unlockedCardBacks.indexOf(item.back) === -1) s.unlockedCardBacks.push(item.back);
      s.selectedCardBack = item.back;
    }
    if (item.anim) {
      s.unlockedWinAnimations = s.unlockedWinAnimations || [];
      if (s.unlockedWinAnimations.indexOf(item.anim) === -1) s.unlockedWinAnimations.push(item.anim);
      s.selectedWinAnimation = item.anim;
    }
    if (item.theme) {
      s.unlockedThemes = s.unlockedThemes || [];
      if (s.unlockedThemes.indexOf(item.theme) === -1) s.unlockedThemes.push(item.theme);
    }
    if (item.booster) {
      s.activeBoosters = s.activeBoosters || {};
      if (item.booster.scoreGames) {
        const cur = s.activeBoosters.scoreMultiplier || { multiplier: 1.5, gamesRemaining: 0 };
        s.activeBoosters.scoreMultiplier = {
          multiplier: item.booster.scoreMultiplier,
          gamesRemaining: cur.gamesRemaining + item.booster.scoreGames,
        };
      }
    }

    const burnedAmount = burn(item.price);
    if (typeof BurnLedger !== 'undefined') {
      BurnLedger.recordBurnEvent({
        amount: burnedAmount,
        itemName: item.name,
        itemId: item.id,
        price: item.price,
      });
      BurnLedger.reportCommunityBurn(burnedAmount);
    }

    Gamification.saveState(s);
    return { ok: true, burned: burnedAmount, item };
  }

  function renderPanel(container) {
    if (!container) return;
    const s = Gamification.loadState();
    container.innerHTML = `
      <div class="gami-shop-head">
        <div>
          <strong>${s.bongaBalance.toLocaleString()} $BONGA</strong>
          <span>${Math.round(BURN_RATE * 100)}% burned per purchase</span>
        </div>
        <div class="gami-shop-burn-stats">
          <span>${(s.bongaBurned || 0).toLocaleString()} burned</span>
          <span id="gami-forge-burn" class="gami-forge-burn">… forge</span>
        </div>
      </div>
      <div class="gami-shop-grid">
        ${CATALOG.map((item) => {
          const isOwned = !item.consumable && owned(item, s);
          const afford = s.bongaBalance >= item.price;
          return `<div class="gami-shop-item ${isOwned ? 'owned' : ''}">
            <span class="gami-shop-icon">${item.icon}</span>
            <div class="gami-shop-meta">
              <div class="gami-shop-name">${item.name}</div>
              <div class="gami-shop-price">${item.price.toLocaleString()} $BONGA</div>
            </div>
            ${isOwned
              ? '<span class="gami-shop-tag">OWNED</span>'
              : `<button type="button" class="gami-shop-buy" data-shop-id="${item.id}" ${afford ? '' : 'disabled'}>Buy</button>`}
          </div>`;
        }).join('')}
      </div>
    `;
    if (typeof BurnLedger !== 'undefined') {
      BurnLedger.fetchCommunityBurnStats().then((data) => {
        const el = container.querySelector('#gami-forge-burn');
        if (!el || !data) return;
        const total = data.communityBurned || 0;
        el.textContent = `${total.toLocaleString()} forge`;
      });
    }

    container.querySelectorAll('.gami-shop-buy').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-shop-id');
        const result = purchase(id);
        if (!result.ok) {
          if (typeof showToast === 'function') showToast(result.error, 'info');
          return;
        }
        if (typeof showToast === 'function') {
          showToast(`Purchased ${result.item.name}! ${result.burned} $BONGA burned`, 'success');
        }
        Gamification.applyCardBacksToBoard();
        renderPanel(container);
        const hub = document.querySelector('#gami-hub');
        if (hub) Gamification.renderTitlePanel(hub);
      });
    });
  }

  return { CATALOG, BURN_RATE, purchase, renderPanel };
})();