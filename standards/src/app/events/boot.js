/**
 * Инициализационные хуки загрузки SPA, маршрутных событий и PWA Service Worker.
 */
import { playSound } from '../core/audio.js';
import { saveState } from '../core/persistence.js';
import { runtimeCache, uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { practiceReviewState, shellUiState, state } from '../core/store.js';
import { applyThemeIcon, toggleTheme, ttmEl } from '../core/theme.js';
import { bumpStreak } from '../core/time_and_streak.js';
import { toggleMastered } from '../domain/echelons.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import { syncDynamicEchelonLabels } from '../domain/tracks_echelon_meta.js';
import { showTactileToast } from '../ui/effects.js';
import { closeMobileDrawer } from '../ui/navigation_chrome.js';
import { closeSettingsModal } from '../views/lazy_modals.js';
import { runLazySandbox } from '../views/lazy_views.js';
import { render } from '../views/router.js';
import { initFlashcardTouchGestures, initMobileDrawerSwipeGestures } from './touch_gestures.js';
export function bindLanguageToggleClicks() {
  document.addEventListener('click', (e) => {
    const tgt = e.target;
    const btn = tgt?.closest ? tgt.closest('.ru-en-btn') : null;
    if (!btn) return;
    const lang = btn.getAttribute('data-lang');
    document.querySelectorAll('.ru-en-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
    showTactileToast(lang === 'en' ? 'English version is in active development 🚀' : 'Выбран русский язык 🇷🇺');
  });
}

/** @param {MouseEvent} e */
function handleCoreClickEvents(e) {
  const tgt = /** @type {Element | null} */ (e.target);
  if (!tgt?.closest) return;
  const tabItem = tgt.closest('.tabbar__item');
  if (tabItem) {
    const route = tabItem.getAttribute('data-route') || tabItem.getAttribute('href')?.replace(/^#/, '');
    if (route) {
      e.preventDefault();
      try {
        playSound('tick');
      } catch (err) {
        logRuntimeWarning('events/boot', err);
      }
      if (location.hash !== '#' + route) location.hash = '#' + route;
      render();
      return;
    }
  }
  const card = tgt.closest('[data-open]');
  if (card) {
    location.hash = '#/topic/' + card.getAttribute('data-open');
    return;
  }
  const m = tgt.closest('[data-master]');
  if (m) {
    const mId = m.getAttribute('data-master');
    if (mId) toggleMastered(mId, true);
    render();
    return;
  }
  const um = tgt.closest('[data-unmaster]');
  if (um) {
    const umId = um.getAttribute('data-unmaster');
    if (umId) toggleMastered(umId, false);
    render();
    return;
  }
  if (tgt.id === 'run-btn') {
    runLazySandbox();
  }
}

export function bindCoreClickAndThemeControls() {
  document.addEventListener('click', handleCoreClickEvents);
  document.getElementById('theme-toggle-d')?.addEventListener('click', toggleTheme);
  if (ttmEl) ttmEl.addEventListener('click', toggleTheme);
  window.addEventListener('hashchange', () => {
    try {
      closeMobileDrawer(true);
      if (shellUiState.isSettingsModalOpen) closeSettingsModal();
    } catch (err) {
      logRuntimeWarning('events/boot', err);
    }
    const curH = location.hash || '';
    const curRev = runtimeCache.stateRevision || 0;
    if (
      runtimeCache.lastRenderedHash === curH &&
      runtimeCache.lastRenderedRev === curRev &&
      Date.now() - (runtimeCache.lastRenderedAt || 0) < 150
    ) {
      return;
    }
    render();
  });
}

export function initSessionRevisionAndStreak() {
  runtimeCache.stateRevision = runtimeCache.stateRevision || 1;
  runtimeCache.lastBackupMirrorAt = 0;
  bumpStreak();
  saveState(state);
}

export function initDynamicEchelonLabels() {
  syncDynamicEchelonLabels();
}

export function initSnippetOutputsSession() {
  uiSession.snippetOutputs = uiSession.snippetOutputs || {};
}

export function bindZenSurrenderClickHandler() {
  if (!runtimeCache.zenSurrenderHandlerBound) {
    runtimeCache.zenSurrenderHandlerBound = true;
    document.addEventListener('click', (ev) => {
      const btn = ev.target?.closest ? ev.target.closest('[data-zen-surrender-task]') : null;
      if (!btn) return;
      ev.preventDefault();
      const tidRaw = btn.getAttribute('data-zen-surrender-task');
      const tid = Number(tidRaw);
      if (!tidRaw || Number.isNaN(tid)) return;
      const skillId = btn.getAttribute('data-zen-surrender-skill') || '';
      const fails = Math.max(2, Number(btn.getAttribute('data-zen-surrender-fails')) || 2);
      uiSession.zenSurrenderedTasks = uiSession.zenSurrenderedTasks || {};
      uiSession.zenSurrenderedTasks[String(tid)] = true;
      try {
        recordTaskSrsReview(tid, {
          skillId,
          failedAttempts: fails,
          usedHelp: true,
          outcome: 'again',
          explicitRating: true,
          fromPracticeReview: Boolean(practiceReviewState?.active),
        });
      } catch (err) {
        logRuntimeWarning('zen-surrender:srs', err);
      }
      try {
        render();
      } catch (err) {
        logRuntimeWarning('zen-surrender:render', err);
      }
      requestAnimationFrame(() => {
        document.querySelector('.zen-solution-card')?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }
}

export function initGesturesAndServiceWorker() {
  initFlashcardTouchGestures();
  initMobileDrawerSwipeGestures();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('sw.js')
        .then((reg) => {
          try {
            reg.update();
          } catch (err) {
            logRuntimeWarning('sw:update', err);
          }
        })
        .catch((err) => logRuntimeWarning('sw:register', err));
    });
  }
  applyThemeIcon();
}
