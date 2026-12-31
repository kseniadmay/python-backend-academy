/**
 * Чистые утилиты дат и форматирования длительности (уровень 0, 0 зависимостей от store).
 */

/** @param {Date | string | number | null} [d] @returns {string} */
export function dateIsoKeyFromDate(d) {
  const rawDt = d instanceof Date ? d : d !== null && d !== undefined && d !== '' ? new Date(d) : new Date();
  const dt = Number.isNaN(rawDt.getTime()) ? new Date() : rawDt;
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
    return Number.isNaN(d.getTime()) ? 0 : d.getTime();
  }
  const t = Date.parse(s);
  return Number.isNaN(t) ? 0 : t;
}

/** @param {unknown} v @returns {string | null} */
export function normalizeLegacyDateToVisitStr(v) {
  if (!v || typeof v !== 'string') return null;
  const s = v.trim();
  const isoM = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoM) {
    const d = new Date(Number(isoM[1]), Number(isoM[2]) - 1, Number(isoM[3]));
    if (!Number.isNaN(d.getTime())) return d.toDateString();
  }
  const t = Date.parse(s);
  if (!Number.isNaN(t)) return new Date(t).toDateString();
  return s;
}

/**
 * Строго разбирает календарный ключ `YYYY-MM-DD`; при невалидной строке возвращает текущую дату.
 * @param {string | null | undefined} rawKey
 * @returns {Date}
 */
function parseStrictIsoKey(rawKey) {
  if (typeof rawKey === 'string') {
    const m = rawKey.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      const y = Number(m[1]);
      const mon = Number(m[2]);
      const day = Number(m[3]);
      const dt = new Date(y, mon - 1, day);
      if (dt.getFullYear() === y && dt.getMonth() === mon - 1 && dt.getDate() === day) {
        return dt;
      }
    }
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** @param {string | null | undefined} isoKey @param {number} days @returns {string} */
export function addDaysToIsoKeyPure(isoKey, days) {
  const dt = parseStrictIsoKey(isoKey);
  dt.setDate(dt.getDate() + Math.round(Number(days) || 0));
  return (
    dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
  );
}

/** @param {string | null | undefined} baseDateKey @param {number} days @returns {string} */
export function addDaysToDateKeyPure(baseDateKey, days) {
  const dt = parseStrictIsoKey(baseDateKey);
  dt.setDate(dt.getDate() + Math.round(Number(days) || 0));
  return (
    dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
  );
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
  const raw = Number(totalMins);
  if (!Number.isFinite(raw) || raw <= 0) return '0 мин';
  const mins = Math.max(1, Math.round(raw));
  if (mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}
