/**
 * Базовые общие реестры и чистые утилиты треков (слой D0: 0 импортов из domain/).
 */

export const UNITS_BY_ID = {};

export const TASK_TO_SKILLS_MAP = {};

export const DECK_TO_SKILLS_MAP = {};

export function getCleanSkillFids(sk) {
  if (!sk || !Array.isArray(sk.fIds)) return [];
  const seen = new Set();
  const out = [];
  sk.fIds.forEach((fid) => {
    if (typeof fid === 'string' && fid && !seen.has(fid)) {
      seen.add(fid);
      out.push(fid);
    }
  });
  return out;
}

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

export function pluralizeRu(n, one, two, five) {
  if (Array.isArray(one)) {
    five = one[2];
    two = one[1];
    one = one[0];
  }
  const abs = Math.abs(Number(n) || 0) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return five;
  if (n1 > 1 && n1 < 5) return two;
  if (n1 === 1) return one;
  return five;
}

export function pluralizeRuCards(n) {
  const rem = Math.abs(Number(n) || 0) % 100;
  const last = rem % 10;
  if (rem >= 11 && rem <= 19) return 'карточек';
  if (last === 1) return 'карточка';
  if (last >= 2 && last <= 4) return 'карточки';
  return 'карточек';
}

export function pluralRuTopics(n) {
  const abs = Math.abs(n || 0) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return 'тем';
  if (n1 > 1 && n1 < 5) return 'темы';
  if (n1 === 1) return 'тема';
  return 'тем';
}
