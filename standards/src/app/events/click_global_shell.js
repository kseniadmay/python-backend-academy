import { playSound } from '../core/audio.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, mockInterviewState, sessionViewState, state } from '../core/store.js';
import { applyHotkeyHintsVisibility, toggleTheme } from '../core/theme.js';
import { getDayCutoffHour, setDayCutoffHour } from '../core/time_and_streak.js';
import { handleAuthToggleAction } from '../domain/auth_profile.js';
import { collectDueCardsQueue, saveCardsHubPosState } from '../domain/srs.js';
import { loadTechInterviewState, saveTechInterviewState } from '../domain/tech_interview_srs.js';
import { showTactileToast } from '../ui/effects.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from '../ui/modal_focus.js';
import { closeMobileDrawer } from '../ui/navigation_chrome.js';
import { closeSettingsModal, openSettingsModal, updateCutoffInSettingsModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';

/** @param {string | null} nextMode */
function resetInterviewToPathRootLight(nextMode) {
  const tiSt = sessionViewState.techInterview ? sessionViewState.techInterview : loadTechInterviewState();
  if (tiSt) {
    if (nextMode === 'tech' || nextMode === 'hr') {
      tiSt.activeMode = nextMode;
    }
    tiSt.subView = 'path';
    tiSt.sprintFinished = false;
    saveTechInterviewState(tiSt);
  }
  if (mockInterviewState) {
    mockInterviewState.tab = 'hr';
    mockInterviewState.hrSubTab = 'path';
  }
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleGlobalNavLinkClick(e) {
  const heroRepeat = e.target.closest(
    '.card-laser .dominant-btn, #sidebar-hero-action-container .dominant-btn, .cocoon-focus-cta'
  );
  if (heroRepeat) {
    const href = heroRepeat.getAttribute('href');
    if (href?.startsWith('#') && location.hash === href) {
      e.preventDefault();
      render();
      return true;
    }
  }
  const navLinkEl = e.target.closest('.navlink, .drawer-nav-link, .nav-sub-item');
  if (!navLinkEl) return false;
  const targetRoute = navLinkEl.getAttribute('data-route') || navLinkEl.getAttribute('href')?.replace(/^#/, '');
  if (!targetRoute) return false;

  if (targetRoute === '/cards') {
    if (cardsHubState) {
      cardsHubState.hubTab = 'cards';
      cardsHubState.flipped = false;
      if (cardsHubState.completed) {
        const freshDue = collectDueCardsQueue();
        if (freshDue.length > 0) {
          cardsHubState.completed = false;
          cardsHubState.duePos = 0;
          cardsHubState.reviewedDueIndices = {};
          cardsHubState.reviewedCardIndices = {};
          cardsHubState.sprintFinished = false;
          cardsHubState.dueQueue = freshDue;
        } else {
          cardsHubState.dueQueue = [];
        }
      }
      saveCardsHubPosState();
    }
  } else if (targetRoute === '/srs') {
    if (cardsHubState) {
      cardsHubState.forcedNoteId = null;
      cardsHubState.forcedCardKey = null;
    }
  } else if (targetRoute === '/notes-review') {
    if (cardsHubState) {
      cardsHubState.hubTab = 'notes';
      cardsHubState.forcedNoteId = null;
      cardsHubState.forcedCardKey = null;
      saveCardsHubPosState();
    }
  } else if (
    targetRoute === '/mock' ||
    targetRoute === '/mock/hr' ||
    targetRoute === '/mock/tech' ||
    navLinkEl.hasAttribute('data-screening-mode')
  ) {
    const explicitMode =
      navLinkEl.getAttribute('data-screening-mode') ||
      (targetRoute === '/mock/tech' ? 'tech' : targetRoute === '/mock/hr' ? 'hr' : null);
    resetInterviewToPathRootLight(explicitMode);
  }

  try {
    playSound('tick');
  } catch (err) {
    logRuntimeWarning('events/click_global_shell', err);
  }
  try {
    closeMobileDrawer(true);
  } catch (err) {
    logRuntimeWarning('events/click_global_shell', err);
  }

  const targetHash = '#' + targetRoute;
  if (location.hash !== targetHash) {
    location.hash = targetHash;
  }
  render();
  e.preventDefault();
  return true;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleGlobalSettingsAndAuthClick(e) {
  if (e.target.closest('[data-open-settings-modal]')) {
    try {
      closeMobileDrawer(true);
    } catch (_e) {
      logRuntimeWarning('events/click_global_shell', _e);
    }
    openSettingsModal();
    return true;
  }
  if (e.target.closest('[data-close-settings-modal]') || e.target.id === 'settings-modal') {
    closeSettingsModal();
    return true;
  }
  if (e.target.closest('[data-open-settings-from-streak]')) {
    const sm = document.getElementById('streak-modal');
    if (sm) {
      releaseModalFocusTrap(sm);
      sm.remove();
    }
    openSettingsModal();
    return true;
  }
  const setCutoffBtn = e.target.closest('[data-set-cutoff]');
  if (setCutoffBtn) {
    const h = parseInt(setCutoffBtn.getAttribute('data-set-cutoff') || '', 10);
    if (!Number.isNaN(h)) {
      setDayCutoffHour(h);
      updateCutoffInSettingsModal(h, true);
      if (showTactileToast) {
        showTactileToast('✓ Окончание суток: ' + String(h).padStart(2, '0') + ':00');
      }
      playSound('click');
    }
    return true;
  }
  const adjCutoffBtn = e.target.closest('[data-action="adjust-cutoff"]');
  if (adjCutoffBtn) {
    const delta = parseInt(adjCutoffBtn.getAttribute('data-delta') || '', 10) || 0;
    const cur = getDayCutoffHour();
    const next = (cur + delta + 24) % 24;
    setDayCutoffHour(next);
    updateCutoffInSettingsModal(next, true);
    if (showTactileToast) {
      showTactileToast('✓ Окончание суток: ' + String(next).padStart(2, '0') + ':00');
    }
    playSound('click');
    return true;
  }
  if (e.target.closest('#settings-theme-toggle')) {
    toggleTheme();
    openSettingsModal();
    return true;
  }
  if (e.target.closest('#settings-sound-toggle')) {
    state.soundEnabled = !state.soundEnabled;
    saveState(state);
    openSettingsModal();
    return true;
  }
  if (e.target.closest('#settings-snow-toggle')) {
    window.toggleAcademySnow?.();
    openSettingsModal();
    return true;
  }
  if (e.target.closest('#settings-hotkeys-toggle') || e.target.closest('[data-toggle-hotkey-hints]')) {
    state.showHotkeyHints = !state.showHotkeyHints;
    saveState(state);
    applyHotkeyHintsVisibility();
    openSettingsModal();
    return true;
  }
  if (e.target.closest('#settings-reset-btn')) {
    closeSettingsModal();
    const rBtn = document.getElementById('reset-btn-d');
    if (rBtn) rBtn.click();
    return true;
  }
  if (e.target.closest('[data-open-echelon-modal]')) {
    const modal = document.getElementById('path-echelon-modal');
    const backdrop = document.getElementById('path-echelon-modal-backdrop');
    if (modal && backdrop) {
      modal.style.display = 'block';
      backdrop.style.display = 'block';
      void modal.offsetWidth;
      modal.classList.add('is-open');
      backdrop.classList.add('is-open');
      activateModalFocusTrap(modal);
      if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
        try {
          navigator.vibrate(10);
        } catch (vErr) {
          logRuntimeWarning('events/click_global_shell', vErr);
        }
      }
    }
    return true;
  }
  if (e.target.closest('[data-auth-action="toggle"]')) {
    handleAuthToggleAction();
    return true;
  }
  if (e.target.closest('[data-action="toggle-srs-intensive-mode"]')) {
    ensureExtendedState();
    state.srsIntensiveMode = !state.srsIntensiveMode;
    saveState(state);
    if (document.getElementById('settings-modal')) {
      openSettingsModal();
    }
    render();
    return true;
  }
  if (e.target.closest('[data-action="toggle-srs-finish-mode"]')) {
    ensureExtendedState();
    state.srsSprintFinishMode = (state.srsSprintFinishMode || 'zen') === 'zen' ? 'triumph' : 'zen';
    saveState(state);
    if (document.getElementById('settings-modal')) {
      openSettingsModal();
    }
    render();
    return true;
  }
  return false;
}
