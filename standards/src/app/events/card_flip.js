/**
 * Компактные DOM-утилиты переворота SRS-карточки без тяжёлых зависимостей рендера.
 */

/** @param {boolean} willBeFlipped */
export function transitionSrsActionDock(willBeFlipped) {
  const showBtn = /** @type {HTMLElement | null} */ (
    document.getElementById('btn-show-answer') || document.querySelector('[data-py-flip-card].btn-cta-dominant')
  );
  const ratingPanel = /** @type {HTMLElement | null} */ (
    document.getElementById('srs-rating-panel') || document.querySelector('.card-rating-grid')
  );
  if (!showBtn && !ratingPanel) return;

  if (willBeFlipped) {
    if (showBtn) {
      showBtn.classList.add('srs-hidden');
      showBtn.style.removeProperty('display');
      showBtn.style.removeProperty('opacity');
      showBtn.style.removeProperty('transform');
      showBtn.style.removeProperty('transition');
      showBtn.style.removeProperty('pointer-events');
    }
    if (ratingPanel) {
      ratingPanel.classList.remove('srs-hidden');
      ratingPanel.style.removeProperty('display');
      ratingPanel.style.removeProperty('opacity');
      ratingPanel.style.removeProperty('transform');
      ratingPanel.style.removeProperty('animation');
    }
  } else {
    if (ratingPanel) {
      ratingPanel.classList.add('srs-hidden');
      ratingPanel.style.removeProperty('display');
      ratingPanel.style.removeProperty('opacity');
      ratingPanel.style.removeProperty('transform');
      ratingPanel.style.removeProperty('transition');
      ratingPanel.style.removeProperty('pointer-events');
    }
    if (showBtn) {
      showBtn.classList.remove('srs-hidden');
      showBtn.style.removeProperty('display');
      showBtn.style.removeProperty('opacity');
      showBtn.style.removeProperty('transform');
      showBtn.style.removeProperty('animation');
    }
  }
}

/** @typedef {Element & { _flipTimer?: ReturnType<typeof setTimeout> | null, _isAnimatingFlip?: boolean }} CardFlipElement */

/** @param {CardFlipElement | null} cardEl */
export function clearCardFlipTimer(cardEl) {
  if (cardEl?._flipTimer) {
    clearTimeout(cardEl._flipTimer);
    cardEl._flipTimer = null;
  }
}

/** @param {CardFlipElement} cardEl */
export function resetCardFlipInstant(cardEl) {
  clearCardFlipTimer(cardEl);
  cardEl._isAnimatingFlip = false;
  cardEl.classList.add('srs-instant-reset');
  cardEl.style.setProperty('transition', 'none', 'important');
  cardEl.style.height = '';
  cardEl.classList.remove('is-flipped', 'fc-card--flipped');
  cardEl.setAttribute('data-flipped', 'false');
  transitionSrsActionDock(false);
}

/**
 * @param {CardFlipElement | null} cardEl
 * @param {boolean} willBeFlipped
 * @param {(() => void)} [onComplete]
 */
export function animateCardFlip(cardEl, willBeFlipped, onComplete) {
  if (!cardEl) {
    if (onComplete) onComplete();
    return;
  }
  const frontFace = cardEl.querySelector('.card-front, .fc-card-front');
  const backFace = cardEl.querySelector('.card-back, .fc-card-back');
  if (!frontFace || !backFace) {
    if (onComplete) onComplete();
    return;
  }

  clearCardFlipTimer(cardEl);
  cardEl._isAnimatingFlip = true;

  // Плавный кросс-фейд кнопок в доке
  transitionSrsActionDock(willBeFlipped);

  if (willBeFlipped) {
    cardEl.classList.add('is-flipped', 'fc-card--flipped');
    cardEl.setAttribute('data-flipped', 'true');
  } else {
    cardEl.classList.remove('is-flipped', 'fc-card--flipped');
    cardEl.setAttribute('data-flipped', 'false');
  }

  cardEl.style.setProperty('transition', 'transform 150ms cubic-bezier(0.2, 0.85, 0.35, 1)', 'important');

  cardEl._flipTimer = setTimeout(function () {
    cardEl._flipTimer = null;
    cardEl.style.height = '';
    cardEl.style.removeProperty('transition');
    cardEl._isAnimatingFlip = false;
    if (onComplete) onComplete();
  }, 155);
}
