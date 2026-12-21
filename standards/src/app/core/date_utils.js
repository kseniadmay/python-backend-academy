/**
 * Чистые утилиты дат и форматирования длительности (уровень 0, 0 зависимостей от store).
 */

/** @param {Date | string | number | null} [d] @returns {string} */
export function dateIsoKeyFromDate(d) {
  const dt = d instanceof Date ? d : new Date(d || Date.now());
  return (
    dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
  );
}

/** @param {unknown} v @returns {number} */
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

/** @param {unknown} v @returns {string | null} */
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

/** @param {string | null | undefined} isoKey @param {number} days @returns {string} */
export function addDaysToIsoKeyPure(isoKey, days) {
  const parts = String(isoKey || dateIsoKeyFromDate(new Date()))
    .split('-')
    .map(Number);
  const dt = new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1);
  dt.setDate(dt.getDate() + Math.round(Number(days) || 0));
  return (
    dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
  );
}

/** @param {string | null | undefined} baseDateKey @param {number} days @returns {string} */
export function addDaysToDateKeyPure(baseDateKey, days) {
  try {
    const base = String(baseDateKey || dateIsoKeyFromDate(new Date()));
    const parts = base.split('-').map(Number);
    const dt = new Date(parts[0], parts[1] - 1, parts[2] + (Number(days) || 0));
    return (
      dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
    );
  } catch (_e) {
    return dateIsoKeyFromDate(new Date());
  }
}

/** @param {number} h @returns {string} */
export function getCutoffDescription(h) {
  const hour = Math.floor(Number(h) || 0);
  if (hour === 0) return 'Календарная полночь (00:00)';
  if (hour >= 1 && hour <= 3) return 'Глубокая ночь (для полуночников)';
  if (hour === 4) return 'Классический стандарт Anki (рекомендуется)';
  if (hour >= 5 && hour <= 7) return 'Раннее утро (до восхода)';
  if (hour >= 8 && hour <= 12) return 'Утренний / дневной ритм';
  return 'Индивидуальное расписание';
}

/** @param {number} totalMins @returns {string} */
export function formatDurationHuman(totalMins) {
  const mins = Math.max(1, Math.round(Number(totalMins) || 0));
  if (mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}
