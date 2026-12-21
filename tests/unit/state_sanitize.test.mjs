import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

import { installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const {
  ensureExtendedState,
  sanitizeAcademyKey,
  sanitizeAcademyState,
  sanitizeCardKey,
} = await import('../../standards/src/app/core/state_sanitize.js');

describe('core/state_sanitize.js — очистка UTF-8, миграция эшелонов и бюджет стейта', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  it('sanitizeAcademyKey и sanitizeCardKey нормализуют номера и удаляют битые байты U+FFFD', () => {
    assert.equal(sanitizeAcademyKey('\uFFFD\uFFFD-4', 'К-'), 'К-004');
    assert.equal(sanitizeAcademyKey('\uFFFD-25', 'Ф-'), 'Ф-025');
    assert.equal(sanitizeCardKey('\uFFFD-25:3'), 'Ф-025:3');
    assert.equal(sanitizeCardKey('Ф-5:12'), 'Ф-005:12');
    assert.equal(sanitizeAcademyKey('hr-\uFFFDintro\u0007', 'К-'), 'hr-intro');
  });

  it('sanitizeAcademyState очищает U+FFFD, мигрирует эшелоны, режет аномальные интервалы и укладывается в бюджет < 250 КБ', () => {
    const dirty = {
      dayCutoffHour: 99,
      selectedEchelon: 2,
      funnelPreset: 'legacy_preset',
      stackBranch: 'django',
      celebratedEchelons: { 1: true, system_design: true, unknown: true },
      readNotes: ['\uFFFD\uFFFD-004', 'К-4', 'К-001'],
      reviewedDecks: ['\uFFFD-025', 'Ф-25'],
      noteSrs: {
        '\uFFFD\uFFFD-004': { step: 2, interval: 7, lastReview: '2026-12-01', focusSteps: [2, 0, 2, -1, 1] },
      },
      cardSrs: {
        '\uFFFD-025:3': { reps: 5, interval: 900, lastReview: '2026-12-01', dueDate: '2029-05-01' },
      },
      cardRatings: {
        '\uFFFD-025:3': 3,
        'Ф-025:3': 4,
      },
      completedNoteSteps: {
        '\uFFFD\uFFFD-004:1': true,
        'bad\uFFFDkey': true,
      },
      unlockedChunks: {
        'skill:\uFFFD-005:1:2': true,
        'lesson:1.1:0:1': true,
        'corrupt\uFFFD': true,
      },
      bugReports: [
        { text: '\uFFFD\uFFFDБаг верстки', context: '\uFFFD#/path', timestamp: '2026-12-01T10:00:00Z' },
        { text: 'Баг верстки', context: '#/path', timestamp: '2026-12-01T10:00:00Z' },
        { text: '\uFFFD\u0007', context: 'empty', timestamp: '2026-12-01T10:01:00Z' },
      ],
    };

    const clean = sanitizeAcademyState(dirty);
    const serialized = JSON.stringify(clean);

    assert.equal(serialized.includes('\uFFFD'), false);
    assert.ok(Buffer.byteLength(serialized, 'utf-8') < 250 * 1024);
    assert.equal(clean.dayCutoffHour, 4);
    assert.equal(clean.selectedEchelon, 'junior');
    assert.equal('funnelPreset' in clean, false);
    assert.equal('stackBranch' in clean, false);
    assert.deepEqual(clean.celebratedEchelons, { start: true, middle_bigtech: true });
    assert.deepEqual(clean.readNotes, ['К-004', 'К-001']);
    assert.deepEqual(clean.reviewedDecks, ['Ф-025']);
    assert.deepEqual(clean.noteSrs['К-004'].focusSteps, [0, 1, 2]);
    assert.equal(clean.cardSrs['Ф-025:3'].interval, 104);
    assert.equal(clean.cardRatings['Ф-025:3'], 4);
    assert.equal(clean.completedNoteSteps['К-004:1'], true);
    assert.equal(Object.keys(clean.completedNoteSteps).length, 1);
    assert.equal(clean.unlockedChunks['skill:К-005:1:2'], true);
    assert.equal(clean.unlockedChunks['lesson:1.1:0:1'], true);
    assert.equal(Object.keys(clean.unlockedChunks).length, 2);
    assert.equal(clean.bugReports.length, 1);
    assert.equal(clean.bugReports[0].text, 'Баг верстки');
  });

  it('ensureExtendedState инициализирует дефолты, парные колоды и legacy-поля', () => {
    const raw = {
      selectedEchelon: 'hr',
      practiceDailyLimit: 7,
      reviewedDecks: ['Ф-005'],
      completedTasks: { 10: true, 11: false, 240: true },
      activityLog: { '2026-12-20': 45 },
      diag: { completed: true, score: 8, total: 10, gaps: ['async'] },
    };

    const ext = ensureExtendedState(raw);
    assert.equal(ext.selectedEchelon, 'start');
    assert.equal(ext.practiceDailyLimit, 0);
    assert.deepEqual(ext.reviewedDecks.sort(), ['Ф-005', 'Ф-229']);
    assert.deepEqual(ext.completedTasks, [10, 240]);
    assert.equal(ext.dailyXpByDate['2026-12-20'], 45);
    assert.equal(ext.diagCompleted, true);
    assert.equal(ext.diagScore, 8);
    assert.deepEqual(ext.diagnosticGaps, ['async']);
  });
});
