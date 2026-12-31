import { emitSparksBurst, registerAwardXp } from '../core/app_bus.js';
import { playSound } from '../core/audio.js';
import { html, renderHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';

/** @param {number} [ms] */
export function triggerTactileHaptic(ms) {
  if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
    try {
      navigator.vibrate(ms || 12);
    } catch (_e) {
      logRuntimeWarning('domain/tracks', _e);
    }
  }
}

/** @param {any} anchorOrEvent @param {number | string} [ratingOrGrade] @param {any} [maybeEvent] @param {number | null} [dynamicDegrees] */
export function triggerSrsDegreeToast(anchorOrEvent, ratingOrGrade, maybeEvent, dynamicDegrees) {
  try {
    if (!document || !document.body) return;
    let rate = ratingOrGrade;
    if (typeof rate === 'string') {
      const parsed = parseInt(rate, 10);
      if (!isNaN(parsed)) rate = parsed;
      else if (rate === 'again' || rate === 'reset') rate = 1;
      else if (rate === 'hard') rate = 2;
      else if (rate === 'good' || rate === 'pass') rate = 3;
      else if (rate === 'easy') rate = 4;
    }

    let deg = typeof dynamicDegrees === 'number' ? dynamicDegrees : null;
    if (deg === null) {
      if (rate === 1) deg = 0;
      else if (rate === 2) deg = 2;
      else if (rate === 3) deg = 3;
      else if (rate === 4) deg = 6;
      else deg = 3;
    }

    // Для «Не помню» (0°C) всплывашка скрыта (Mastery Learning без негатива)
    if (deg <= 0) return;

    const toastText = `+${deg}°`;
    let colorStyle = '';
    let shadowStyle = '';

    const _isLightDeg = isLightThemeActive();
    if (deg <= 2) {
      colorStyle = _isLightDeg
        ? 'color:#9f1239;background:#fff1f2;border:1.5px solid #e11d48;'
        : 'color:#fda4af;background:rgba(190,18,60,0.24);border:1.5px solid rgba(244,63,94,0.60);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 24px rgba(190,18,60,0.22);'
        : 'box-shadow:0 0 18px rgba(225,29,72,0.52), 0 8px 24px rgba(0,0,0,0.5);';
    } else if (deg <= 5) {
      colorStyle = _isLightDeg
        ? 'color:#9a3412;background:#fff7ed;border:1.5px solid #ea580c;'
        : 'color:#fed7aa;background:rgba(234,88,12,0.24);border:1.5px solid rgba(251,146,60,0.68);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 24px rgba(234,88,12,0.22);'
        : 'box-shadow:0 0 20px rgba(249,115,22,0.58), 0 8px 24px rgba(0,0,0,0.5);';
    } else if (deg <= 11) {
      colorStyle = _isLightDeg
        ? 'color:#854d0e;background:#fefce8;border:1.5px solid #ca8a04;'
        : 'color:#fef08a;background:rgba(234,179,8,0.22);border:1.5px solid rgba(250,204,21,0.72);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 24px rgba(202,138,4,0.24);'
        : 'box-shadow:0 0 22px rgba(250,204,21,0.60), 0 8px 24px rgba(0,0,0,0.5);';
    } else {
      colorStyle = _isLightDeg
        ? 'color:#713f12;background:#fef9c3;border:1.5px solid #eab308;'
        : 'color:#fffbeb;background:rgba(254,243,199,0.24);border:1.5px solid rgba(253,224,71,0.86);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 26px rgba(234,179,8,0.30);'
        : 'box-shadow:0 0 24px rgba(254,240,138,0.68), 0 8px 24px rgba(0,0,0,0.5);';
    }

    let originX = window.innerWidth / 2;
    let originY = window.innerHeight / 2;
    /** @type {Element | null} */
    let anchorEl = null;
    /** @type {{ clientX?: number, clientY?: number } | null} */
    let evt = null;

    if (anchorOrEvent && anchorOrEvent.target && anchorOrEvent.clientX !== undefined) {
      evt = anchorOrEvent;
      anchorEl = anchorOrEvent.target;
    } else if (anchorOrEvent && 'getBoundingClientRect' in anchorOrEvent) {
      anchorEl = anchorOrEvent;
    } else if (anchorOrEvent && anchorOrEvent.clientX !== undefined && anchorOrEvent.clientY !== undefined) {
      originX = anchorOrEvent.clientX;
      originY = anchorOrEvent.clientY;
    }

    if (maybeEvent && maybeEvent.clientX !== undefined) {
      evt = maybeEvent;
    }

    if (anchorEl && 'getBoundingClientRect' in anchorEl) {
      const r = anchorEl.getBoundingClientRect();
      if (r && (r.width > 0 || r.height > 0)) {
        originX = Math.round(r.left + r.width / 2);
        originY = Math.round(r.top);
      }
    } else if (
      evt &&
      typeof evt.clientX === 'number' &&
      typeof evt.clientY === 'number' &&
      (evt.clientX > 0 || evt.clientY > 0)
    ) {
      originX = evt.clientX;
      originY = evt.clientY;
    }

    document.querySelectorAll('.srs-floating-degree-toast').forEach((el) => {
      try {
        if (el && el.parentNode) el.parentNode.removeChild(el);
      } catch (_e) {
        logRuntimeWarning('domain/tracks', _e);
      }
    });

    const toast = document.createElement('div');
    toast.className = 'srs-floating-degree-toast';
    toast.textContent = toastText;
    toast.style.cssText = `position:fixed;left:${originX}px;top:${originY}px;transform:translate(-50%,-100%);pointer-events:none;z-index:100000;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:14.5px;font-weight:800;padding:4px 11px;border-radius:999px;backdrop-filter:none;-webkit-backdrop-filter:none;white-space:nowrap;animation:srsFloatDegreeToast 0.85s cubic-bezier(0.16,1,0.3,1) forwards;${colorStyle}${shadowStyle}`;

    const removeToast = () => {
      try {
        if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
      } catch (_e) {
        logRuntimeWarning('domain/tracks', _e);
      }
    };
    toast.addEventListener('animationend', removeToast, { once: true });
    toast.addEventListener('animationcancel', removeToast, { once: true });

    document.body.appendChild(toast);
    setTimeout(removeToast, 900);
  } catch (_err) {
    logRuntimeWarning('domain/tracks', _err);
  }
}

/** @param {number} amount @param {any} [anchorEl] */
export function awardXp(amount, anchorEl) {
  ensureExtendedState();
  state.xp += amount;
  const k = dateIsoKey();
  state.dailyXpByDate[k] = (state.dailyXpByDate[k] || 0) + amount;
  saveState(state);
  playSound('xp');
  if (anchorEl && !anchorEl._skipSparksInAward) {
    try {
      emitSparksBurst(anchorEl, amount);
    } catch (_e) {
      logRuntimeWarning('domain/tracks', _e);
    }
  }
  try {
    const dayVal = todayXp();
    document.querySelectorAll('.sprint-xp-pill').forEach(function (el) {
      renderHtml(el, html`🔥 +${dayVal}°C<span class="sprint-xp-subtext"> за сутки</span>`);
      el.title = `Прогрев горна за сутки: ${dayVal}°C`;
    });
  } catch (e) {
    logRuntimeWarning('domain/tracks', e);
  }
}

export function todayXp() {
  ensureExtendedState();

  return state.dailyXpByDate[dateIsoKey()] || 0;
}

// Register all 7 Mastery Tracks (Python, Web, Backend, Algorithms, Databases, Architecture, Infrastructure)
registerAwardXp(awardXp);
