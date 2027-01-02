import { emitSparksBurst, registerAwardXp } from '../core/app_bus.js';
import { playSound } from '../core/audio.js';
import { html, renderHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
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

/** @param {import('../types.d.ts').SparksAnchor} anchorOrEvent @param {number | string} [ratingOrGrade] @param {import('../types.d.ts').SparksAnchor} [maybeEvent] @param {number | null} [dynamicDegrees] */
export function triggerSrsDegreeToast(anchorOrEvent, ratingOrGrade, maybeEvent, dynamicDegrees) {
  try {
    if (!document?.body) return;
    let rate = ratingOrGrade;
    if (typeof rate === 'string') {
      const parsed = parseInt(rate, 10);
      if (!Number.isNaN(parsed)) rate = parsed;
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
    const levelCls = deg <= 2 ? 'l1' : deg <= 5 ? 'l2' : deg <= 11 ? 'l3' : 'l4';

    let originX = window.innerWidth / 2;
    let originY = window.innerHeight / 2;
    /** @type {Element | null} */
    let anchorEl = null;
    /** @type {{ clientX?: number, clientY?: number } | null} */
    let evt = null;

    if (anchorOrEvent && 'target' in anchorOrEvent && anchorOrEvent.target && anchorOrEvent.clientX !== undefined) {
      evt = anchorOrEvent;
      anchorEl = 'getBoundingClientRect' in anchorOrEvent.target ? /** @type {Element} */ (anchorOrEvent.target) : null;
    } else if (anchorOrEvent && 'getBoundingClientRect' in anchorOrEvent) {
      anchorEl = /** @type {Element} */ (anchorOrEvent);
    } else if (
      anchorOrEvent &&
      'clientX' in anchorOrEvent &&
      anchorOrEvent.clientX !== undefined &&
      anchorOrEvent.clientY !== undefined
    ) {
      originX = anchorOrEvent.clientX;
      originY = anchorOrEvent.clientY;
    }

    if (maybeEvent && 'clientX' in maybeEvent && maybeEvent.clientX !== undefined) {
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
        if (el?.parentNode) el.parentNode.removeChild(el);
      } catch (_e) {
        logRuntimeWarning('domain/tracks', _e);
      }
    });

    const toast = document.createElement('div');
    toast.className = `srs-floating-degree-toast srs-floating-degree-toast--${levelCls}`;
    toast.textContent = toastText;
    toast.style.left = `${originX}px`;
    toast.style.top = `${originY}px`;

    const removeToast = () => {
      try {
        if (toast?.parentNode) toast.parentNode.removeChild(toast);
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

/** @param {number} amount @param {import('../types.d.ts').SparksAnchor} [anchorEl] */
export function awardXp(amount, anchorEl) {
  ensureExtendedState();
  state.xp += amount;
  const k = dateIsoKey();
  state.dailyXpByDate[k] = (state.dailyXpByDate[k] || 0) + amount;
  saveState(state);
  playSound('xp');
  if (anchorEl && !(/** @type {Element} */ (anchorEl)._skipSparksInAward)) {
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
