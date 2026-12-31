/**
 * Unit-тесты для core/date_utils.js и core/time_and_streak.js.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

const storage = installMemoryStorage();
const {
  addDaysToDateKeyPure,
  addDaysToIsoKeyPure,
  dateIsoKeyFromDate,
  formatDurationHuman,
  getCutoffDescription,
  normalizeLegacyDateToVisitStr,
  parseVisitTimestamp,
} = await import('../../standards/src/app/core/date_utils.js');
const {
  addDaysToDateKey,
  addDaysToIsoKey,
  bumpStreak,
  dateIsoKey,
  getDayCutoffHour,
  getEffectiveDate,
  setDayCutoffHour,
} = await import('../../standards/src/app/core/time_and_streak.js');
const { state } = await import('../../standards/src/app/core/store.js');
const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');

function resetEnv() {
  clearPendingSaveTimer(runtimeCache);
  storage.clear();
  state.lastVisit = null;
  state.streak = 0;
  state.bestStreak = 0;
  state.streakFreezes = 0;
}

describe('core/date_utils.js — чистые утилиты дат и длительности', () => {
  it('dateIsoKeyFromDate форматирует Date и epoch 0, а на мусор возвращает сегодняшнюю дату', () => {
    assert.equal(dateIsoKeyFromDate(new Date(2026, 0, 5)), '2026-01-05');
    assert.equal(dateIsoKeyFromDate(new Date(2026, 11, 28)), '2026-12-28');
    const epochKey = dateIsoKeyFromDate(0);
    assert.ok(epochKey.startsWith('1969-') || epochKey.startsWith('1970-'));
    assert.equal(dateIsoKeyFromDate('not-a-date'), dateIsoKeyFromDate(new Date()));
  });

  it('parseVisitTimestamp корректно парсит ISO-ключи и отклоняет мусор', () => {
    const ts = parseVisitTimestamp('2026-05-10');
    assert.ok(ts > 0);
    assert.equal(parseVisitTimestamp(''), 0);
    assert.equal(parseVisitTimestamp(null), 0);
    assert.equal(parseVisitTimestamp('not-a-date'), 0);
  });

  it('normalizeLegacyDateToVisitStr конвертирует ISO-строку в toDateString()', () => {
    const expected = new Date(2026, 4, 10).toDateString();
    assert.equal(normalizeLegacyDateToVisitStr('2026-05-10'), expected);
    assert.equal(normalizeLegacyDateToVisitStr(''), null);
  });

  it('addDaysToIsoKeyPure и addDaysToDateKeyPure корректно сдвигают даты и не дают NaN на мусоре', () => {
    assert.equal(addDaysToIsoKeyPure('2026-12-30', 3), '2027-01-02');
    assert.equal(addDaysToIsoKeyPure('2026-03-01', -1), '2026-02-28');
    assert.equal(addDaysToDateKeyPure('2026-01-31', 1), '2026-02-01');
    const badRes = addDaysToDateKeyPure('bad', 1);
    assert.match(badRes, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!badRes.includes('NaN'));
    const invalidCal = addDaysToIsoKeyPure('2026-02-31', 0);
    assert.match(invalidCal, /^\d{4}-\d{2}-\d{2}$/);
    assert.notEqual(invalidCal, '2026-02-31');
  });

  it('getCutoffDescription и formatDurationHuman возвращают человекочитаемые строки', () => {
    assert.ok(getCutoffDescription(0).includes('00:00'));
    assert.ok(getCutoffDescription(4).includes('Anki'));
    assert.equal(formatDurationHuman(0), '0 мин');
    assert.equal(formatDurationHuman(-10), '0 мин');
    assert.equal(formatDurationHuman(45), '45 мин');
    assert.equal(formatDurationHuman(60), '1 ч');
    assert.equal(formatDurationHuman(125), '2 ч 5 мин');
  });
});

describe('core/time_and_streak.js — граница учебного дня и стрик', () => {
  it('setDayCutoffHour ограничивает значение диапазоном 0..23', () => {
    resetEnv();
    setDayCutoffHour(4);
    assert.equal(getDayCutoffHour(), 4);
    setDayCutoffHour(25);
    assert.equal(getDayCutoffHour(), 23);
    setDayCutoffHour(-3);
    assert.equal(getDayCutoffHour(), 0);
    setDayCutoffHour(4);
  });

  it('getEffectiveDate сдвигает раннее утро на предыдущий учебный день', () => {
    resetEnv();
    setDayCutoffHour(4);
    const early = new Date(2026, 5, 10, 2, 30, 0);
    const noon = new Date(2026, 5, 10, 12, 0, 0);
    assert.equal(dateIsoKey(getEffectiveDate(early)), '2026-06-09');
    assert.equal(dateIsoKey(getEffectiveDate(noon)), '2026-06-10');
  });

  it('bumpStreak увеличивает стрик и использует streakFreezes при пропуске', () => {
    resetEnv();
    const yesterday = addDaysToIsoKey(dateIsoKey(), -1);
    state.lastVisit = new Date(
      Number(yesterday.slice(0, 4)),
      Number(yesterday.slice(5, 7)) - 1,
      Number(yesterday.slice(8, 10))
    ).toDateString();
    state.streak = 5;
    state.bestStreak = 5;
    bumpStreak();
    assert.equal(state.streak, 6);
    assert.equal(state.bestStreak, 6);

    // Пропуск 1 дня при наличии заморозки
    const twoDaysAgo = addDaysToDateKey(dateIsoKey(), -2);
    state.lastVisit = new Date(
      Number(twoDaysAgo.slice(0, 4)),
      Number(twoDaysAgo.slice(5, 7)) - 1,
      Number(twoDaysAgo.slice(8, 10))
    ).toDateString();
    state.streakFreezes = 2;
    state.streak = 6;
    bumpStreak();
    assert.equal(state.streak, 7);
    assert.equal(state.streakFreezes, 1);

    // Нехватка заморозок сбрасывает стрик на 1, но не сжигает оставшиеся заморозки
    const fourDaysAgo = addDaysToDateKey(dateIsoKey(), -4);
    state.lastVisit = new Date(
      Number(fourDaysAgo.slice(0, 4)),
      Number(fourDaysAgo.slice(5, 7)) - 1,
      Number(fourDaysAgo.slice(8, 10))
    ).toDateString();
    state.streakFreezes = 1;
    state.streak = 10;
    bumpStreak();
    assert.equal(state.streak, 1);
    assert.equal(state.streakFreezes, 1);
  });
});
