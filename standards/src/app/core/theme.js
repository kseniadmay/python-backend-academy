import { render, setTheme } from '../views/router.js';
import { ICONS, STORE_KEY } from './constants.js';
import { renderTrustedHtml } from './html.js';
import { getIdeSolvedMap } from './persistence.js';
import { runtimeCache } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { ensureExtendedState, safeParseJsonObj } from './state_sanitize.js';
import { set_state, state } from './store.js';
import { bumpStreak } from './time_and_streak.js';

/* ================= THEME ================= */

export function effectiveDark() {
  if (document.documentElement.getAttribute('data-theme') === 'dark') return true;
  if (document.documentElement.getAttribute('data-theme') === 'light') return false;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemeIcon() {
  const dark = effectiveDark();
  const pillHTML = `
    <span class="theme-pill-track">
      <span class="theme-pill-icon theme-pill-sun" aria-hidden="true">${ICONS.sun}</span>
      <span class="theme-pill-icon theme-pill-moon" aria-hidden="true">${ICONS.moon}</span>
      <span class="theme-pill-thumb" aria-hidden="true"></span>
    </span>`;
  const elD = document.getElementById('theme-toggle-d');
  const elM = document.getElementById('theme-toggle-m');
  if (elD) {
    renderTrustedHtml(elD, pillHTML);
    elD.setAttribute('aria-checked', dark ? 'true' : 'false');
    elD.classList.toggle('theme-dark', dark);
    elD.classList.toggle('theme-light', !dark);
  }
  if (elM) {
    renderTrustedHtml(elM, pillHTML);
    elM.setAttribute('aria-checked', dark ? 'true' : 'false');
    elM.classList.toggle('theme-dark', dark);
    elM.classList.toggle('theme-light', !dark);
  }
  const elDrawer = document.getElementById('drawer-theme-btn');
  if (elDrawer) {
    renderTrustedHtml(elDrawer, pillHTML);
    elDrawer.setAttribute('aria-checked', dark ? 'true' : 'false');
    elDrawer.classList.toggle('theme-dark', dark);
    elDrawer.classList.toggle('theme-light', !dark);
  }
  const iconHref = dark ? 'icon-dark.svg' : 'icon-light.svg';
  const faviconEl = document.querySelector('link[rel="icon"]');
  if (faviconEl && faviconEl.getAttribute('href') !== iconHref) {
    faviconEl.setAttribute('href', iconHref);
  }
  const appleIconEl = document.querySelector('link[rel="apple-touch-icon"]');
  if (appleIconEl && appleIconEl.getAttribute('href') !== iconHref) {
    appleIconEl.setAttribute('href', iconHref);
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

export function _v0_toggleTheme() {
  setTheme(effectiveDark() ? 'light' : 'dark');
}

export const ttmEl = document.getElementById('theme-toggle-m');

// Smooth Theme Transition Wrapper (View Transition API + CSS smooth transition)

export const _origToggleTheme = _v0_toggleTheme;

export function toggleTheme() {
  const runToggle = function () {
    try {
      document.documentElement.classList.add('theme-transitioning');
    } catch (e) {
      logRuntimeWarning('core/theme', e);
    }
    _origToggleTheme();
    setTimeout(function () {
      try {
        document.documentElement.classList.remove('theme-transitioning');
      } catch (e) {
        logRuntimeWarning('core/theme', e);
      }
    }, 360);
  };
  if (globalThis.document?.startViewTransition) {
    try {
      document.startViewTransition(runToggle);
      return;
    } catch (e) {
      logRuntimeWarning('core/theme', e);
    }
  }
  runToggle();
}

export function init_core_theme_0() {
  if (state.theme) {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.classList.toggle('theme-light', state.theme === 'light');
    document.documentElement.classList.toggle('theme-dark', state.theme === 'dark');
  }

  applyHotkeyHintsVisibility();
}

export function init_core_theme_1() {
  document.getElementById('reset-btn-d').addEventListener('click', function () {
    if (
      confirm(
        'Сбросить текущий прогресс? Автоматическая резервная копия будет сохранена (её можно восстановить в окне «Бэкап»).'
      )
    ) {
      runtimeCache.isResettingProgress = true;
      try {
        const preResetSnap = {
          savedAt: Date.now(),
          academyState: state,
          ideStatus: getIdeSolvedMap(),
          ideDrafts: safeParseJsonObj ? safeParseJsonObj(localStorage.getItem('practice-ide-drafts')) || {} : {},
        };
        localStorage.setItem('academy_state_pre_reset_backup', JSON.stringify(preResetSnap));
        [
          STORE_KEY,
          'py_backend_academy_v1',
          'py-backend-academy-v2',
          'academy_state_backup_v1',
          'practice-ide-status',
          'practice-ide-status-backup',
          'practice-ide-drafts',
        ].forEach(function (k) {
          try {
            localStorage.removeItem(k);
          } catch (ignore) {
            logRuntimeWarning('core/theme', ignore);
          }
        });
        window.name = '';
      } catch (e) {
        logRuntimeWarning('core/theme', e);
      }
      set_state({ streak: 0, lastVisit: null, mastered: [], theme: state.theme, completedLessons: [] });
      ensureExtendedState();
      bumpStreak();
      runtimeCache.isResettingProgress = false;
      render();
    }
  });
}

export function isLightThemeActive() {
  return !effectiveDark();
}
