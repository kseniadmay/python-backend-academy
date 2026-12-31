import {
  addDaysToDateKeyPure as _addDaysToDateKeyRaw,
  addDaysToIsoKeyPure as _addDaysToIsoKeyRaw,
  formatDurationHuman,
  getCutoffDescription,
  normalizeLegacyDateToVisitStr,
  parseVisitTimestamp,
} from './date_utils.js';
import { saveState } from './persistence.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { ensureExtendedState } from './state_sanitize.js';
import { state } from './store.js';

export { formatDurationHuman, getCutoffDescription, normalizeLegacyDateToVisitStr, parseVisitTimestamp };

/** @returns {number} */
export function getDayCutoffHour() {
  try {
    if (state && typeof state.dayCutoffHour === 'number' && state.dayCutoffHour >= 0 && state.dayCutoffHour <= 23) {
      return Math.floor(state.dayCutoffHour);
    }
  } catch (_e) {
    logRuntimeWarning('core/time_and_streak', _e);
  }
  return 4; // По умолчанию: 04:00 (классический стандарт Anki для полуночников)
}

/** @param {number} h @returns {number} */
export function setDayCutoffHour(h) {
  ensureExtendedState();
  const valid = Math.max(0, Math.min(23, Math.floor(Number(h) || 0)));
  state.dayCutoffHour = valid;
  saveState(state);
  return valid;
}

/** @param {Date | string | number | null} [d] @returns {Date} */
export function getEffectiveDate(d) {
  const hasVal = d !== null && d !== undefined && d !== '';
  const rawBase = hasVal ? (d instanceof Date ? new Date(d.getTime()) : new Date(d)) : new Date();
  const base = Number.isNaN(rawBase.getTime()) ? new Date() : rawBase;
  const cutoff = getDayCutoffHour();
  if (cutoff === 0) return base;
  return new Date(base.getTime() - cutoff * 3600000);
}

/** @returns {string} */
export function todayStr() {
  return getEffectiveDate().toDateString();
}

/** @param {Date | string | number | null} [d] @returns {string} */
export function dateIsoKey(d) {
  const hasVal = d !== null && d !== undefined && d !== '';
  const rawDt = hasVal ? (d instanceof Date ? d : new Date(d)) : getEffectiveDate();
  const dt = Number.isNaN(rawDt.getTime()) ? getEffectiveDate() : rawDt;
  return (
    dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
  );
}

/** @param {number} [cutoffHour] @returns {{ hours: number, minutes: number, totalMs: number }} */
export function getTimeUntilDayCutoff(cutoffHour) {
  const cutoff = typeof cutoffHour === 'number' ? cutoffHour : getDayCutoffHour();
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), cutoff, 0, 0, 0);
  if (now >= target) {
    target.setDate(target.getDate() + 1);
  }
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const diffHours = Math.floor(diffMs / 3600000);
  const diffMinutes = Math.floor((diffMs % 3600000) / 60000);
  return { hours: diffHours, minutes: diffMinutes, totalMs: diffMs };
}

/** @param {number} [cutoffHour] @returns {string} */
export function formatTimeUntilCutoff(cutoffHour) {
  const t = getTimeUntilDayCutoff(cutoffHour);
  if (t.hours === 0 && t.minutes === 0) return 'менее минуты';
  if (t.hours === 0) return `${t.minutes} мин.`;
  return `${t.hours} ч. ${t.minutes} мин.`;
}

/** @returns {string} */
export function formatEffectiveDateHuman() {
  const eff = getEffectiveDate();
  const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  const months = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ];
  return `${days[eff.getDay()]}, ${eff.getDate()} ${months[eff.getMonth()]} ${eff.getFullYear()}`;
}

// Upgrade bumpStreak so it runs AFTER multi-source hydration, consumes streakFreezes on missed days, and never resets a student's streak on update

/**
 * Переводит локальную дату timestamp в DST-устойчивый номер календарного дня UTC.
 * @param {number} ts
 * @returns {number}
 */
function toUtcDayNumber(ts) {
  const dt = new Date(ts);
  return Math.floor(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) / 86400000);
}

/** @returns {void} */
export function bumpStreak() {
  ensureExtendedState();
  const today = todayStr();
  const todayTs = parseVisitTimestamp(today);
  const prevTs = parseVisitTimestamp(state.lastVisit);
  const diffDays = prevTs > 0 && todayTs > 0 ? toUtcDayNumber(todayTs) - toUtcDayNumber(prevTs) : null;
  if (state.lastVisit === today || diffDays === 0) {
    if ((state.streak || 0) < 1) state.streak = 1;
    state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
    state.lastVisit = today;
    saveState(state);
    return;
  }
  if (diffDays !== null) {
    if (diffDays === 1) {
      state.streak = Math.max(1, (state.streak || 0) + 1);
    } else if (diffDays > 1) {
      const missedDays = diffDays - 1;
      if ((state.streakFreezes || 0) >= missedDays) {
        state.streakFreezes = (state.streakFreezes || 0) - missedDays;
        state.streak = Math.max(1, (state.streak || 0) + 1);
      } else {
        // Неиспользованные заморозки сохраняются, если их не хватило спасти серию.
        state.streak = 1;
      }
    } else {
      state.streak = Math.max(1, state.streak || 1);
    }
  } else {
    state.streak = Math.max(1, state.streak || 1);
  }
  state.bestStreak = Math.max(state.bestStreak || 0, state.streak || 1);
  state.lastVisit = today;
  saveState(state);
}

/** @param {string | null | undefined} isoKey @param {number} days @returns {string} */
export function addDaysToIsoKey(isoKey, days) {
  return _addDaysToIsoKeyRaw(isoKey || dateIsoKey(), days);
}

// ================= REMNOTE SPACED REPETITION ENGINE (SRS) =================

/** @param {string | null | undefined} baseDateKey @param {number} days @returns {string} */
export function addDaysToDateKey(baseDateKey, days) {
  return _addDaysToDateKeyRaw(baseDateKey || dateIsoKey(), days);
}
