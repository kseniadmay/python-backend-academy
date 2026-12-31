/**
 * Базовые общие реестры и чистые утилиты треков (слой D0: 0 импортов из domain/).
 */

/** @type {Record<string, import('../types.d.ts').UnitObj>} */
export const UNITS_BY_ID = {};

/** @type {Record<string, import('../types.d.ts').SkillObj[]>} */
export const TASK_TO_SKILLS_MAP = {};

/** @type {Record<string, import('../types.d.ts').SkillObj[]>} */
export const DECK_TO_SKILLS_MAP = {};

/** @param {import('../types.d.ts').SkillObj | null | undefined} sk @returns {string[]} */
export function getCleanSkillFids(sk) {
  if (!sk || !Array.isArray(sk.fIds)) return [];
  const seen = new Set();
  /** @type {string[]} */
  const out = [];
  sk.fIds.forEach((fid) => {
    if (typeof fid === 'string' && fid && !seen.has(fid)) {
      seen.add(fid);
      out.push(fid);
    }
  });
  return out;
}

/** @param {string | number | null | undefined} id @param {string | null | undefined} title @returns {string} */
export function cleanUnitTitle(id, title) {
  if (!title) return '';
  return String(title)
    .replace(/^(?:Юнит|Урок|Модуль)\s+[\d.]+\s*[:·•\-–—]?\s*/i, '')
    .replace(
      new RegExp(`^(?:(?:Юнит|Урок|Модуль)\\s*)?${String(id || '').replace('.', '\\.')}\\s*[:·•\\-–—]?\\s*`, 'i'),
      ''
    )
    .trim();
}

/** @param {string | null | undefined} title @returns {string} */
export function cleanNoteTitle(title) {
  if (!title) return '';
  return String(title)
    .replace(/^К-\d+\s*[:·•\-–—]?\s*/i, '')
    .replace(/^\d+\.\d+(?:\.\d+)?\s*[:·•\-–—]?\s*/, '')
    .trim();
}

/** @param {string | null | undefined} title @returns {string} */
export function cleanStepTitle(title) {
  if (!title) return '';
  const cleaned = cleanNoteTitle(title)
    .replace(/^Часть\s+[IVX]+\s*[—–-]\s*/i, '')
    .replace(/^Юнит\s+[\d.]+\s*[·•–—:-]\s*/i, '')
    .trim();
  return (cleaned.split(/\s*[·•–—]\s*|:\s+/)[0] || cleaned).trim();
}

/** @param {number} n @param {string | string[]} one @param {string} [two] @param {string} [five] @returns {string} */
export function pluralizeRu(n, one, two, five) {
  let f1 = '';
  let f2 = two || '';
  let f5 = five || '';
  if (Array.isArray(one)) {
    f5 = one[2] || '';
    f2 = one[1] || '';
    f1 = one[0] || '';
  } else {
    f1 = one || '';
  }
  const abs = Math.abs(Number(n) || 0) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return f5;
  if (n1 > 1 && n1 < 5) return f2;
  if (n1 === 1) return f1;
  return f5;
}

/** @param {number} n @returns {string} */
export function pluralizeRuCards(n) {
  const rem = Math.abs(Number(n) || 0) % 100;
  const last = rem % 10;
  if (rem >= 11 && rem <= 19) return 'карточек';
  if (last === 1) return 'карточка';
  if (last >= 2 && last <= 4) return 'карточки';
  return 'карточек';
}

/** @param {number} n @returns {string} */
export function pluralRuTopics(n) {
  const abs = Math.abs(n || 0) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return 'тем';
  if (n1 > 1 && n1 < 5) return 'темы';
  if (n1 === 1) return 'тема';
  return 'тем';
}
