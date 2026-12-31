/**
 * Сенсорные свайп-жесты для карточек SRS и мобильного дровера навигации.
 */
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { cardsHubState, pySkillViewState } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { triggerTactileHaptic } from '../domain/tracks_gamification.js';
import { closeMobileDrawer, openMobileDrawer } from '../ui/navigation_chrome.js';

/** @param {any} cardEl */
function isCardCurrentlyFlipped(cardEl) {
  return (
    cardEl.classList.contains('fc-card--flipped') ||
    cardEl.classList.contains('fc-card--Answer') ||
    Boolean(cardsHubState?.flipped) ||
    Boolean(pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped)
  );
}

/**
 * @param {any} el
 * @param {boolean} clearOpacity
 */
function resetSwipeCardStyles(el, clearOpacity) {
  el.style.transform = '';
  if (clearOpacity) el.style.opacity = '';
  el.style.boxShadow = '';
  el.style.borderColor = '';
}

/** @param {any} el */
function trySwipeFlipFrontCard(el) {
  el.style.transition = 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)';
  resetSwipeCardStyles(el, false);
  const flipBtn = el.querySelector('[data-hub-flip]') || document.querySelector('[data-hub-flip], [data-py-flip-card]');
  if (!flipBtn) return false;
  try {
    triggerTactileHaptic(12);
  } catch (err) {
    logRuntimeWarning('touch:haptic', err);
  }
  flipBtn.click();
  return true;
}

/**
 * @param {any} card
 * @param {number} dx
 */
function applyFlippedSwipeGlow(card, dx) {
  if (dx < -25) {
    card.style.boxShadow = '0 12px 32px rgba(225,29,72,0.38), 0 0 20px rgba(225,29,72,0.22)';
    card.style.borderColor = 'rgba(244,63,94,0.7)';
  } else if (dx > 25) {
    const light = isLightThemeActive();
    card.style.boxShadow = light
      ? '0 12px 32px rgba(124,58,237,0.28), 0 0 20px rgba(124,58,237,0.16)'
      : '0 12px 32px rgba(16,185,129,0.38), 0 0 20px rgba(16,185,129,0.22)';
    card.style.borderColor = light ? 'rgba(124,58,237,0.75)' : 'rgba(52,211,153,0.8)';
  } else {
    card.style.boxShadow = '';
    card.style.borderColor = '';
  }
}

/**
 * @param {any} card
 * @param {number} dx
 * @param {number} dy
 * @param {number} dt
 * @param {boolean} isFlipped
 */
function handleCardSwipeCommit(card, dx, dy, dt, isFlipped) {
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.15 && dt < 700) {
    if (dx < -50) {
      if (isFlipped) {
        card.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.4, 1), opacity 0.2s';
        card.style.transform = 'translate3d(-120%, 0, 0) rotate(-16deg)';
        card.style.opacity = '0';
        try {
          triggerTactileHaptic(15);
        } catch (err) {
          logRuntimeWarning('touch:haptic', err);
        }
        setTimeout(() => {
          resetSwipeCardStyles(card, true);
          const againBtn = document.querySelector('[data-py-rate-card="1"], [data-hub-rate="1"]');
          if (againBtn) againBtn.click();
        }, 180);
        return true;
      }
      return trySwipeFlipFrontCard(card);
    }
    if (isFlipped) {
      card.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.4, 1), opacity 0.2s';
      card.style.transform = 'translate3d(120%, 0, 0) rotate(16deg)';
      card.style.opacity = '0';
      try {
        triggerTactileHaptic(15);
      } catch (err) {
        logRuntimeWarning('touch:haptic', err);
      }
      resetSwipeCardStyles(card, true);
      const easyBtn =
        document.querySelector('[data-py-rate-card="4"], [data-hub-rate="4"]') ||
        document.querySelector('[data-py-rate-card="3"], [data-hub-rate="3"]');
      if (easyBtn) easyBtn.click();
      return true;
    }
    return trySwipeFlipFrontCard(card);
  }
  if (dy < -45 && Math.abs(dy) > Math.abs(dx) * 1.2 && dt < 600 && !isFlipped) {
    return trySwipeFlipFrontCard(card);
  }
  return false;
}

export function initFlashcardTouchGestures() {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  /** @type {Element | null} */
  let activeCard = null;
  let isSwipingCard = false;

  document.addEventListener(
    'touchstart',
    (e) => {
      const tgt = e.target;
      const card = tgt && tgt.closest ? tgt.closest('.fc-card:not(.srs-note-card)') : null;
      if (!card) return;
      const touch = e.changedTouches ? e.changedTouches[0] : e;
      touchStartX = touch.clientX || 0;
      touchStartY = touch.clientY || 0;
      touchStartTime = Date.now();
      activeCard = card;
      isSwipingCard = false;
      card.style.transition = 'none';
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!activeCard) return;
      const touch = e.changedTouches ? e.changedTouches[0] : e;
      const dx = (touch.clientX || 0) - touchStartX;
      const dy = (touch.clientY || 0) - touchStartY;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 0.75) {
        isSwipingCard = true;
        const rot = Math.max(-14, Math.min(14, dx * 0.07)).toFixed(2);
        activeCard.style.transform = `translate3d(${dx}px, ${dy * 0.15}px, 0) rotate(${rot}deg)`;
        if (isCardCurrentlyFlipped(activeCard)) applyFlippedSwipeGlow(activeCard, dx);
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchend',
    (e) => {
      if (!activeCard) return;
      const card = activeCard;
      activeCard = null;
      const touch = e.changedTouches ? e.changedTouches[0] : e;
      const dx = (touch.clientX || 0) - touchStartX;
      const dy = (touch.clientY || 0) - touchStartY;
      const dt = Date.now() - touchStartTime;
      if (handleCardSwipeCommit(card, dx, dy, dt, isCardCurrentlyFlipped(card))) return;

      if (isSwipingCard) {
        card.style.transition =
          'transform 0.32s cubic-bezier(0.2, 0.85, 0.35, 1), box-shadow 0.25s, border-color 0.25s';
        resetSwipeCardStyles(card, false);
        setTimeout(() => {
          if (card) card.style.transition = '';
        }, 340);
      } else {
        card.style.transition = '';
        resetSwipeCardStyles(card, false);
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchcancel',
    () => {
      if (!activeCard) return;
      activeCard.style.transition = 'transform 0.3s ease-out, box-shadow 0.25s, border-color 0.25s';
      resetSwipeCardStyles(activeCard, false);
      activeCard = null;
    },
    { passive: true }
  );
}

export function initMobileDrawerSwipeGestures() {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let isTrackingOpenSwipe = false;
  let isTrackingCloseSwipe = false;
  /** @type {Element | null} */
  let drawerPanelEl = null;

  document.addEventListener(
    'touchstart',
    (e) => {
      if (!e.touches || e.touches.length > 1) return;
      const touch = e.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchStartTime = Date.now();
      isTrackingOpenSwipe = false;
      isTrackingCloseSwipe = false;
      drawerPanelEl = null;
      const drawerModal = document.getElementById('mobile-drawer-modal');
      if (drawerModal && !drawerModal.classList.contains('is-closing')) {
        drawerPanelEl = drawerModal.querySelector('.mobile-side-drawer-panel');
        isTrackingCloseSwipe = true;
      } else if (window.innerWidth <= 880) {
        const tgt = e.target;
        if (
          tgt &&
          tgt.closest &&
          tgt.closest('input, textarea, select, .monaco-editor, .cm-editor, .zen-code-area, [contenteditable="true"]')
        )
          return;
        if (tgt && tgt.closest && tgt.closest('.fc-card:not(.srs-note-card)')) return;
        if (touchStartX <= 75 || (tgt && tgt.closest && tgt.closest('.topbar, .topbar-menu-btn'))) {
          isTrackingOpenSwipe = true;
        }
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!e.touches || e.touches.length > 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (isTrackingCloseSwipe && drawerPanelEl) {
        if (dx < 0 && Math.abs(dx) > Math.abs(dy) * 0.85) {
          drawerPanelEl.style.transition = 'none';
          drawerPanelEl.style.transform = `translateX(${dx}px)`;
        }
      } else if (isTrackingOpenSwipe && dx > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        isTrackingOpenSwipe = false;
        openMobileDrawer();
        try {
          triggerTactileHaptic(15);
        } catch (err) {
          logRuntimeWarning('touch:drawer', err);
        }
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchend',
    (e) => {
      const touch = e.changedTouches?.[0] || e.touches?.[0] || null;
      if (!touch) return;
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      const dt = Date.now() - touchStartTime;
      if (isTrackingCloseSwipe && drawerPanelEl) {
        if ((dx < -45 || (dx < -25 && dt < 350)) && Math.abs(dx) > Math.abs(dy) * 0.75) {
          closeMobileDrawer();
          try {
            triggerTactileHaptic(12);
          } catch (err) {
            logRuntimeWarning('touch:drawer', err);
          }
        } else {
          drawerPanelEl.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
          drawerPanelEl.style.transform = '';
        }
        isTrackingCloseSwipe = false;
        drawerPanelEl = null;
      } else if (isTrackingOpenSwipe) {
        if (dx > 35 && Math.abs(dx) > Math.abs(dy) * 1.1 && dt < 450) {
          openMobileDrawer();
          try {
            triggerTactileHaptic(15);
          } catch (err) {
            logRuntimeWarning('touch:drawer', err);
          }
        }
        isTrackingOpenSwipe = false;
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchcancel',
    () => {
      if (drawerPanelEl) {
        drawerPanelEl.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
        drawerPanelEl.style.transform = '';
        drawerPanelEl = null;
      }
      isTrackingOpenSwipe = false;
      isTrackingCloseSwipe = false;
    },
    { passive: true }
  );
}
