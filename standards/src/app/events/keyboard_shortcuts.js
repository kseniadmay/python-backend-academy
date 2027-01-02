import { currentRoute } from '../core/app_bus.js';
import { playSound } from '../core/audio.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { cardsHubState, pySkillViewState, shellUiState } from '../core/store.js';
import { saveCardsHubPosState } from '../domain/srs.js';
import { releaseModalFocusTrap } from '../ui/modal_focus.js';
import { closeSettingsModal } from '../views/lazy_modals.js';
import { callLazyCloseIdeNoteModal } from '../views/lazy_views.js';
import { render } from '../views/router.js';
import { animateCardFlip } from './card_flip.js';

export function hasOpenModal() {
  if (shellUiState.isSettingsModalOpen) return true;
  const sel =
    '.modal.is-open, .modal[style*="display: block"], .search-modal-backdrop.is-open, #settings-modal, #mobile-drawer-modal, #ti-cheat-backdrop, #silkSheet.open, #echelon-triumph-modal-backdrop[style*="flex"], #bug-report-modal, #handover-modal, #path-echelon-modal.is-open, #streak-modal, #zen-problem-sheet.is-open, .ut-start-backdrop, #path-finale-modal-overlay.open, .celebration-modal-overlay, #path-anchored-popover:not([style*="display: none"])';
  return Boolean(document.querySelector(sel));
}

/** @param {KeyboardEvent} e */
function handleEscapeShortcut(e) {
  if (cardsHubState?.flipped) {
    e.preventDefault();
    cardsHubState.flipped = false;
    saveCardsHubPosState();
    try {
      playSound('flip');
    } catch (err) {
      logRuntimeWarning('key:esc', err);
    }
    const cardEl = document.getElementById('srs-active-card');
    if (cardEl) animateCardFlip(cardEl, false);
    else render();
    return true;
  }
  if (pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped) {
    e.preventDefault();
    pySkillViewState.cardFlipped = false;
    try {
      playSound('flip');
    } catch (err) {
      logRuntimeWarning('key:esc', err);
    }
    const cardEl = document.getElementById('srs-active-card');
    if (cardEl) animateCardFlip(cardEl, false);
    else render();
    return true;
  }
  if (document.getElementById('ti-cheat-backdrop') || document.getElementById('ide-note-modal')) {
    callLazyCloseIdeNoteModal();
    return true;
  }
  if (shellUiState.isSettingsModalOpen) {
    closeSettingsModal();
    return true;
  }
  const dismissibleModals = [
    '#mobile-drawer-modal',
    '#path-echelon-modal.is-open',
    '#streak-modal',
    '#handover-modal',
    '#bug-report-modal',
    '#echelon-triumph-modal-backdrop[style*="flex"]',
    '#zen-problem-sheet.is-open',
    '.ut-start-backdrop',
    '#path-finale-modal-overlay.open',
    '.celebration-modal-overlay',
  ];
  for (const modalSel of dismissibleModals) {
    const modalEl = document.querySelector(modalSel);
    if (!modalEl) continue;
    const closeBtn = modalEl.querySelector(
      '[data-close-modal], [data-close-drawer], [data-close-sheet], [data-close-streak-modal], [data-close-handover], [data-close-bug-modal], [data-close-echelon-modal], .zen-problem-sheet-close, .modal-close, .close-btn, button[aria-label*="Закрыть"]'
    );
    if (closeBtn && 'HTMLElement' in globalThis && closeBtn instanceof globalThis.HTMLElement) {
      e.preventDefault();
      closeBtn.click();
      return true;
    }
    e.preventDefault();
    releaseModalFocusTrap(modalEl);
    modalEl.remove();
    return true;
  }
  const popover = document.getElementById('path-anchored-popover');
  const backdrop = document.getElementById('path-popover-backdrop');
  if (backdrop) backdrop.style.display = 'none';
  if (popover?.style && popover.style.display !== 'none') {
    popover.style.display = 'none';
    const returnId = popover.getAttribute('data-return-focus-unit');
    Array.from(document.querySelectorAll('.hex-tactile-node'))
      .find((n) => n.getAttribute('data-unit-id') === returnId)
      ?.focus?.();
    return true;
  }
  return false;
}

/**
 * @param {KeyboardEvent} e
 * @param {string} digitKey
 */
function handleDigitShortcut(e, digitKey) {
  const taskRateDock = document.querySelector('.zen-rate-dock');
  if (taskRateDock) {
    const sel =
      digitKey === '1'
        ? '[data-rate-task-srs$=":again"]'
        : digitKey === '2'
          ? '[data-rate-task-srs$=":good"]'
          : '[data-rate-task-srs$=":easy"]';
    const btn = taskRateDock.querySelector(sel);
    if (btn) {
      e.preventDefault();
      btn.click();
      return true;
    }
  }
  if (
    cardsHubState?.hubTab === 'notes' &&
    (currentRoute().startsWith('/cards') || currentRoute().startsWith('/notes-review'))
  ) {
    const sel =
      digitKey === '1' ? '[data-srs-note-reset]' : digitKey === '2' ? '[data-srs-note-pass]' : '[data-srs-note-easy]';
    const btn = document.querySelector(sel);
    if (btn) {
      e.preventDefault();
      btn.click();
      return true;
    }
  }
  const isFlipped =
    Boolean(cardsHubState?.flipped) || Boolean(pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped);
  if (!isFlipped) return false;
  let rateBtn = document.querySelector(`[data-hotkey="${digitKey}"]`);
  if (!rateBtn) {
    let rateSel = `[data-py-rate-card="${digitKey}"], [data-hub-rate="${digitKey}"]`;
    if (digitKey === '1' || digitKey === '2') rateSel += ', [data-py-rate-card="hard"], [data-hub-rate="hard"]';
    else if (digitKey === '3') rateSel += ', [data-py-rate-card="good"], [data-hub-rate="good"]';
    else if (digitKey === '4') rateSel += ', [data-py-rate-card="easy"], [data-hub-rate="easy"]';
    rateBtn = document.querySelector(rateSel);
  }
  if (rateBtn) {
    e.preventDefault();
    rateBtn.click();
    return true;
  }
  return false;
}

/** @param {KeyboardEvent} e */
function handleSrsNavigationShortcuts(e) {
  const isNotesRoute = Boolean(
    cardsHubState?.hubTab === 'notes' &&
      (currentRoute().startsWith('/cards') || currentRoute().startsWith('/notes-review'))
  );
  const isFlipped =
    Boolean(cardsHubState?.flipped) || Boolean(pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped);

  if (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') {
    const srsNoteCta = document.querySelector(
      '[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]'
    );
    if (srsNoteCta) {
      e.preventDefault();
      srsNoteCta.click();
      return true;
    }
    if (cardsHubState?.flipped) {
      const b = document.querySelector('[data-hub-rate="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return true;
      }
    }
    if (pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped) {
      const b = document.querySelector('[data-py-rate-card="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return true;
      }
    }
    const flipBtn = document.querySelector('[data-py-flip-card], [data-hub-flip]');
    if (flipBtn) {
      e.preventDefault();
      flipBtn.click();
      return true;
    }
    const pyNextBtn = document.querySelector('[data-chunk-more="py"], [data-py-next-step], [data-py-finish-note]');
    if (pyNextBtn) {
      e.preventDefault();
      pyNextBtn.click();
      return true;
    }
  }
  if (e.key === 'ArrowLeft') {
    if (isNotesRoute) {
      const target = document.querySelector(
        '[data-srs-note-chunk-prev]:not([disabled]), [data-srs-note-prev-step]:not([disabled])'
      );
      if (target) {
        e.preventDefault();
        target.click();
        return true;
      }
    }
    if (isFlipped) {
      const flipBack = document.querySelector('.fc-flip-back-btn, [data-hub-turn-back]');
      if (flipBack) {
        e.preventDefault();
        flipBack.click();
        return true;
      }
    }
    const prevBtn = document.querySelector('[data-py-prev-card]:not([disabled]), [data-hub-prev]:not([disabled])');
    if (prevBtn) {
      e.preventDefault();
      prevBtn.click();
      return true;
    }
  }
  if (e.key === 'ArrowRight') {
    if (isNotesRoute) {
      const nextCta = document.querySelector(
        '[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]'
      );
      if (nextCta) {
        e.preventDefault();
        nextCta.click();
        return true;
      }
    }
    if (isFlipped) {
      const easyBtn =
        document.querySelector('[data-py-rate-card="4"], [data-hub-rate="4"]') ||
        document.querySelector('[data-py-rate-card="3"], [data-hub-rate="3"]');
      if (easyBtn) {
        e.preventDefault();
        easyBtn.click();
        return true;
      }
    }
    const nextBtn = document.querySelector('[data-py-next-card]:not([disabled]), [data-hub-next]:not([disabled])');
    if (nextBtn) {
      e.preventDefault();
      nextBtn.click();
      return true;
    }
  }
  return false;
}

/** @param {KeyboardEvent} e */
function handleEnterShortcut(e) {
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
    const bsNext = document.querySelector(
      '.academy-bottom-sheet [data-lesson-next], .academy-bottom-sheet [data-diag-next], .academy-bottom-sheet [data-py-step-check-next]'
    );
    if (bsNext) {
      e.preventDefault();
      bsNext.click();
      return;
    }
    const srsNoteCta = document.querySelector(
      '[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]'
    );
    if (srsNoteCta) {
      e.preventDefault();
      srsNoteCta.click();
      return;
    }
    const srsNotePass = document.querySelector('[data-srs-note-pass]');
    if (srsNotePass && cardsHubState?.hubTab === 'notes') {
      e.preventDefault();
      srsNotePass.click();
      return;
    }
    if (cardsHubState?.flipped) {
      const b = document.querySelector('[data-hub-rate="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return;
      }
    }
    if (pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped) {
      const b = document.querySelector('[data-py-rate-card="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return;
      }
    }
    const flipBtn = document.querySelector('[data-py-flip-card], [data-hub-flip]');
    if (flipBtn) {
      e.preventDefault();
      flipBtn.click();
      return;
    }
    const pyNextBtn = document.querySelector('[data-chunk-more="py"], [data-py-next-step], [data-py-finish-note]');
    if (pyNextBtn) {
      e.preventDefault();
      pyNextBtn.click();
    }
  }
}

/** @param {KeyboardEvent} e */
export function handleGlobalKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const runSelectors = [
      '[data-lesson-verify]',
      '[data-lesson-verify-cmd]',
      '[data-py-run-task]',
      '[data-prac-run]',
      '[data-boss-run]',
      '[data-hr-task-run]',
      '[data-mock-run]',
      '[data-ti-ide-run]',
      '#run-btn',
      '[data-run-lab-scratchpad]',
    ];
    for (const sel of runSelectors) {
      const btn = document.querySelector(sel);
      if (btn) {
        e.preventDefault();
        btn.click();
        return;
      }
    }
  }
  const tag = (e.target?.tagName || '').toLowerCase();
  if (
    e.key === 'Tab' &&
    e.target &&
    (e.target.id === 'skill-lab-scratchpad' || e.target.classList?.contains('code-editor'))
  ) {
    e.preventDefault();
    const ta = /** @type {HTMLTextAreaElement} */ (e.target);
    const s = ta.selectionStart ?? 0;
    const curVal = ta.value || '';
    ta.value = curVal.substring(0, s) + '    ' + curVal.substring(ta.selectionEnd ?? s);
    ta.selectionStart = ta.selectionEnd = s + 4;
    try {
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (err) {
      logRuntimeWarning('key:tab', err);
    }
    return;
  }
  if (tag === 'textarea' || tag === 'input' || tag === 'select') return;
  if (e.key === 'Escape' && handleEscapeShortcut(e)) return;

  const focusedPathNode = e.target?.closest ? e.target.closest('.hex-tactile-node') : null;
  if (focusedPathNode && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
    const nodes = Array.from(document.querySelectorAll('.hex-tactile-node'));
    const cur = nodes.indexOf(focusedPathNode);
    const next =
      e.key === 'ArrowDown'
        ? Math.min(nodes.length - 1, cur + 1)
        : e.key === 'ArrowUp'
          ? Math.max(0, cur - 1)
          : e.key === 'Home'
            ? 0
            : nodes.length - 1;
    if (next !== cur && nodes[next]) {
      e.preventDefault();
      nodes[next].focus();
      nodes[next].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
  }
  if (e.key === 'Enter' && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
    const activeEl = document.activeElement;
    const interactiveFocus = activeEl?.closest?.('button, a, summary, [role="button"], [role="dialog"]');
    if (!interactiveFocus && !hasOpenModal()) {
      const dominantCta = document.querySelector(
        '.dashboard-container .btn-dominant-cta, .dashboard-container .cocoon-focus-cta'
      );
      if (dominantCta) {
        e.preventDefault();
        dominantCta.click();
        return;
      }
    }
  }
  const interactiveSel =
    '[data-direct-unit], [data-gate-track], .hex-challenge-node, .hex-tactile-node, .path-popover-step, .pro-lesson-row, [data-pro-start]';
  const hitInteractive =
    (e.key === 'Enter' || e.code === 'Space') && e.target?.closest ? e.target.closest(interactiveSel) : null;
  if (hitInteractive) {
    e.preventDefault();
    const clickEv = globalThis.MouseEvent
      ? new MouseEvent('click', { bubbles: true, cancelable: true })
      : /** @type {Event} */ (/** @type {unknown} */ ({ type: 'click', bubbles: true }));
    hitInteractive.dispatchEvent(clickEv);
    return;
  }
  if (['h', 'H', 'р', 'Р'].includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const rescueBtn = document.querySelector('[data-py-rescue-card], [data-hub-rescue]');
    if (rescueBtn) {
      e.preventDefault();
      rescueBtn.click();
      return;
    }
  }
  if (handleSrsNavigationShortcuts(e)) return;
  /** @type {Record<string, string>} */
  const digitMap = {
    Digit1: '1',
    Numpad1: '1',
    Digit2: '2',
    Numpad2: '2',
    Digit3: '3',
    Numpad3: '3',
    Digit4: '4',
    Numpad4: '4',
  };
  const digitKey = ['1', '2', '3', '4'].includes(e.key) ? e.key : digitMap[e.code] || '';
  if (digitKey && handleDigitShortcut(e, digitKey)) return;
  handleEnterShortcut(e);
}
