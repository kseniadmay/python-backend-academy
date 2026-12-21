import { saveState } from './persistence.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { ensureExtendedState } from './state_sanitize.js';
import { state } from './store.js';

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

export function setDayCutoffHour(h) {
  ensureExtendedState();
  const valid = Math.max(0, Math.min(23, Math.floor(Number(h) || 0)));
  state.dayCutoffHour = valid;
  saveState(state);
  return valid;
}

export function getEffectiveDate(d) {
  const base = d ? (d instanceof Date ? new Date(d.getTime()) : new Date(d)) : new Date();
  const cutoff = getDayCutoffHour();
  if (cutoff === 0) return base;
  return new Date(base.getTime() - cutoff * 3600000);
}

export function todayStr() {
  return getEffectiveDate().toDateString();
}

export function dateIsoKey(d) {
  const dt = d ? (d instanceof Date ? d : new Date(d)) : getEffectiveDate();
  return (
    dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
  );
}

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

export function formatTimeUntilCutoff(cutoffHour) {
  const t = getTimeUntilDayCutoff(cutoffHour);
  if (t.hours === 0 && t.minutes === 0) return 'менее минуты';
  if (t.hours === 0) return `${t.minutes} мин.`;
  return `${t.hours} ч. ${t.minutes} мин.`;
}

export function getCutoffDescription(h) {
  const hour = Math.floor(Number(h) || 0);
  if (hour === 0) return 'Календарная полночь (00:00)';
  if (hour >= 1 && hour <= 3) return 'Глубокая ночь (для полуночников)';
  if (hour === 4) return 'Классический стандарт Anki (рекомендуется)';
  if (hour >= 5 && hour <= 7) return 'Раннее утро (до восхода)';
  if (hour >= 8 && hour <= 12) return 'Утренний / дневной ритм';
  return 'Индивидуальное расписание';
}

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

export function _v0_bumpStreak() {
  const today = todayStr();
  if (state.lastVisit === today) return;
  if (state.lastVisit) {
    const prev = new Date(state.lastVisit);
    const diffDays = Math.round((new Date(today).getTime() - prev.getTime()) / 86400000);
    state.streak = diffDays === 1 ? state.streak + 1 : 1;
  } else {
    state.streak = 1;
  }
  state.lastVisit = today;
  saveState(state);
}

export function parseVisitTimestamp(v) {
  if (!v || typeof v !== 'string') return 0;
  const s = v.trim();
  const isoM = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoM) {
    const d = new Date(Number(isoM[1]), Number(isoM[2]) - 1, Number(isoM[3]));
    return isNaN(d.getTime()) ? 0 : d.getTime();
  }
  const t = Date.parse(s);
  return isNaN(t) ? 0 : t;
}

export function normalizeLegacyDateToVisitStr(v) {
  if (!v || typeof v !== 'string') return null;
  const s = v.trim();
  const isoM = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoM) {
    const d = new Date(Number(isoM[1]), Number(isoM[2]) - 1, Number(isoM[3]));
    if (!isNaN(d.getTime())) return d.toDateString();
  }
  const t = Date.parse(s);
  if (!isNaN(t)) return new Date(t).toDateString();
  return s;
}

// Upgrade bumpStreak so it runs AFTER multi-source hydration, consumes streakFreezes on missed days, and never resets a student's streak on update

export function bumpStreak() {
  ensureExtendedState();
  const today = todayStr();
  const todayTs = parseVisitTimestamp(today);
  const prevTs = parseVisitTimestamp(state.lastVisit);
  if (state.lastVisit === today || (prevTs > 0 && Math.round((todayTs - prevTs) / 86400000) === 0)) {
    if ((state.streak || 0) < 1) state.streak = 1;
    state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
    state.lastVisit = today;
    saveState(state);
    return;
  }
  if (prevTs > 0) {
    const diffDays = Math.round((todayTs - prevTs) / 86400000);
    if (diffDays === 1) {
      state.streak = Math.max(1, (state.streak || 0) + 1);
    } else if (diffDays > 1) {
      const missedDays = diffDays - 1;
      if ((state.streakFreezes || 0) >= missedDays) {
        state.streakFreezes -= missedDays;
        state.streak = Math.max(1, (state.streak || 0) + 1);
      } else {
        if ((state.streakFreezes || 0) > 0) state.streakFreezes = 0;
        state.streak = Math.max(1, state.streak || 1);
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

export function addDaysToIsoKey(isoKey, days) {
  const parts = String(isoKey || dateIsoKey())
    .split('-')
    .map(Number);
  const dt = new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1);
  dt.setDate(dt.getDate() + Math.round(Number(days) || 0));
  return (
    dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
  );
}

// ================= REMNOTE SPACED REPETITION ENGINE (SRS) =================

export function addDaysToDateKey(baseDateKey, days) {
  try {
    const base = String(baseDateKey || dateIsoKey());
    const parts = base.split('-').map(Number);
    const dt = new Date(parts[0], parts[1] - 1, parts[2] + (Number(days) || 0));
    return (
      dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
    );
  } catch (e) {
    return dateIsoKey();
  }
}
