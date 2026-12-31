import {
  currentRoute,
  emitScheduleProgressSync,
  getTechInterviewStateSnapshot,
  requestRender,
  resetTechInterviewStateStore,
} from './app_bus.js';
import { ICONS, PROGRESS_SYNC_REVISION_KEY, STORE_KEY } from './constants.js';
import { html, renderHtml } from './html.js';
import {
  clearIndexedDBProgressAsync,
  flushSaveState,
  getIdeSolvedMap,
  resetPersistenceCaches,
  saveState,
} from './persistence.js';
import { runtimeCache } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { safeParseJsonObj } from './state_merge.js';
import { ensureExtendedState } from './state_sanitize.js';
import { appStore, state, syncViewStoresFromState } from './store.js';
import { bumpStreak } from './time_and_streak.js';

/* ================= THEME ================= */

export function effectiveDark() {
  if (document.documentElement.getAttribute('data-theme') === 'dark') return true;
  if (document.documentElement.getAttribute('data-theme') === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export function applyThemeIcon() {
  const dark = effectiveDark();
  const pillHTML = html`
    <span class="theme-pill-track">
      <span class="theme-pill-icon theme-pill-sun" aria-hidden="true">${ICONS.sun}</span>
      <span class="theme-pill-icon theme-pill-moon" aria-hidden="true">${ICONS.moon}</span>
      <span class="theme-pill-thumb" aria-hidden="true"></span>
    </span>`;
  const elD = document.getElementById('theme-toggle-d');
  const elM = document.getElementById('theme-toggle-m');
  if (elD) {
    renderHtml(elD, pillHTML);
    elD.setAttribute('aria-checked', dark ? 'true' : 'false');
    elD.classList.toggle('theme-dark', dark);
    elD.classList.toggle('theme-light', !dark);
  }
  if (elM) {
    renderHtml(elM, pillHTML);
    elM.setAttribute('aria-checked', dark ? 'true' : 'false');
    elM.classList.toggle('theme-dark', dark);
    elM.classList.toggle('theme-light', !dark);
  }
  const elDrawer = document.getElementById('drawer-theme-btn');
  if (elDrawer) {
    renderHtml(elDrawer, pillHTML);
    elDrawer.setAttribute('aria-checked', dark ? 'true' : 'false');
    elDrawer.classList.toggle('theme-dark', dark);
    elDrawer.classList.toggle('theme-light', !dark);
  }
  const iconHref = dark ? 'icon-dark.svg' : 'icon-light.svg';
  const faviconEl = document.querySelector('link[rel="icon"]');
  if (faviconEl && faviconEl.getAttribute('href') !== iconHref) {
    faviconEl.setAttribute('href', iconHref);
  }
  const themeColorEl = document.querySelector('meta[name="theme-color"]:not([media])');
  if (themeColorEl) {
    themeColorEl.setAttribute('content', dark ? '#0d1016' : '#faf8f5');
  }
}

export function applyHotkeyHintsVisibility() {
  const isEnabled = Boolean(state && state.showHotkeyHints === true);
  if (isEnabled) {
    document.documentElement.setAttribute('data-hotkey-hints', 'on');
  } else {
    document.documentElement.removeAttribute('data-hotkey-hints');
  }
}

export const ttmEl = document.getElementById('theme-toggle-m');

// Smooth Theme Transition (View Transition API + CSS smooth transition)
export function toggleTheme() {
  const runToggle = function () {
    try {
      document.documentElement.classList.add('theme-transitioning');
    } catch (e) {
      logRuntimeWarning('core/theme', e);
    }
    setTheme(effectiveDark() ? 'light' : 'dark');
    setTimeout(function () {
      try {
        document.documentElement.classList.remove('theme-transitioning');
      } catch (e) {
        logRuntimeWarning('core/theme', e);
      }
    }, 360);
  };
  if (globalThis.document && 'startViewTransition' in document && document.startViewTransition) {
    try {
      document.startViewTransition(runToggle);
      return;
    } catch (e) {
      logRuntimeWarning('core/theme', e);
    }
  }
  runToggle();
}

export function applyInitialThemeAndHotkeys() {
  if (state.theme) {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.classList.toggle('theme-light', state.theme === 'light');
    document.documentElement.classList.toggle('theme-dark', state.theme === 'dark');
  }

  applyHotkeyHintsVisibility();
}

export function bindDesktopProgressResetButton() {
  const resetBtn = document.getElementById('reset-btn-d');
  if (!resetBtn) return;
  resetBtn.addEventListener('click', function () {
    if (
      confirm(
        'Сбросить текущий прогресс? Автоматическая резервная копия будет сохранена (её можно восстановить в окне «Бэкап»).'
      )
    ) {
      runtimeCache.isResettingProgress = true;
      const prevEpoch = Math.max(Number(state.resetEpoch) || 0, Number(state.restoreEpoch) || 0);
      const nextResetEpoch = Math.max(Date.now(), prevEpoch + 1);
      try {
        const preResetSnap = {
          savedAt: Date.now(),
          academyState: state,
          ideStatus: getIdeSolvedMap(),
          ideDrafts: safeParseJsonObj ? safeParseJsonObj(localStorage.getItem('practice-ide-drafts')) || {} : {},
          techInterviewState: getTechInterviewStateSnapshot(),
        };
        localStorage.setItem('academy_state_pre_reset_backup', JSON.stringify(preResetSnap));
      } catch (e) {
        logRuntimeWarning('core/theme', e);
        runtimeCache.isResettingProgress = false;
        globalThis.alert?.(
          'Не удалось сохранить резервную копию перед сбросом (недостаточно памяти браузера). Сброс отменён.'
        );
        return;
      }
      try {
        [
          STORE_KEY,
          'py_backend_academy_v1',
          'py-backend-academy-v2',
          'academy_state_backup_v1',
          'practice-ide-status',
          'practice-ide-status-backup',
          'practice-ide-drafts',
          'practice-ide-drafts-meta',
          PROGRESS_SYNC_REVISION_KEY,
        ].forEach(function (k) {
          try {
            localStorage.removeItem(k);
          } catch (ignore) {
            logRuntimeWarning('core/theme', ignore);
          }
        });
        window.name = '';
        resetPersistenceCaches();
        resetTechInterviewStateStore();
        clearIndexedDBProgressAsync();
        runtimeCache.noteSrsStatsMemo = null;
        runtimeCache.srsStatsMemo = null;
        runtimeCache.srsDailyMemo = null;
        runtimeCache.stateCanonSigMemo = null;
      } catch (e) {
        logRuntimeWarning('core/theme', e);
      }
      appStore.setState(
        ensureExtendedState({
          streak: 0,
          lastVisit: null,
          mastered: [],
          theme: state.theme,
          completedLessons: [],
          resetEpoch: nextResetEpoch,
        })
      );
      syncViewStoresFromState(state);
      bumpStreak();
      flushSaveState(true);
      runtimeCache.isResettingProgress = false;
      emitScheduleProgressSync();
      requestRender();
    }
  });
}

/** @param {import('../types.d.ts').ThemeMode} mode */
export function setTheme(mode) {
  const prevTheme = document.documentElement.getAttribute('data-theme') || null;
  if (mode) {
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.classList.toggle('theme-light', mode === 'light');
    document.documentElement.classList.toggle('theme-dark', mode === 'dark');
    state.theme = mode;
  } else {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.classList.remove('theme-light', 'theme-dark');
    state.theme = null;
  }

  saveState(state);
  applyThemeIcon();

  const nextTheme = mode || null;
  const viewRoot = document.getElementById('view-root');
  if (prevTheme !== nextTheme && viewRoot && viewRoot.children.length > 0) {
    const rt = currentRoute();
    const safeFullRerender =
      rt === '/' || rt === '/dashboard' || rt === '/path' || rt === '/pro' || rt === '/map' || rt === '/docs';
    if (safeFullRerender) {
      const sy = window.scrollY;
      requestRender();
      if (sy) window.scrollTo(0, sy);
    } else {
      const isLt = isLightThemeActive ? isLightThemeActive() : nextTheme === 'light';
      document.querySelectorAll('.fc-q-sub').forEach(function (el) {
        el.style.color = isLt ? '#5b21b6' : '#a7f3d0';
      });
      document.querySelectorAll('.fc-divider').forEach(function (el) {
        el.style.background =
          'linear-gradient(90deg, transparent, ' +
          (isLt ? 'rgba(124,58,237,0.38)' : 'rgba(52,211,153,0.45)') +
          ', transparent)';
      });
      document.querySelectorAll('#srs-card-answer.fc-a-mastery').forEach(function (el) {
        el.style.color = isLt ? '#0f172a' : '#f8fafc';
      });
    }
  }
}

export function isLightThemeActive() {
  return !effectiveDark();
}
