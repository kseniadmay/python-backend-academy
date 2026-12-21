import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

import { installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const {
  canonicalProgressSignature,
  mergeIdeDraftMaps,
  mergeIdeStatusMaps,
  mergeProgressStates,
  safeParseJsonObj,
  uniqueArrayUnion,
} = await import('../../standards/src/app/core/state_merge.js');

describe('core/state_merge.js — монотонное слияние прогресса', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  it('uniqueArrayUnion объединяет массивы без дублей и null/undefined', () => {
    assert.deepEqual(uniqueArrayUnion(['a', null, 'b'], ['b', undefined, 'c', 'a']), ['a', 'b', 'c']);
  });

  it('mergeProgressStates монотонно сливает XP, списки, cardSrs, noteSrs и очищает U+FFFD', () => {
    const base = {
      updatedAt: 1000,
      xp: 500,
      streak: 5,
      bestStreak: 7,
      selectedEchelon: 'start',
      readNotes: ['К-001', '\uFFFD-002'],
      reviewedDecks: ['Ф-001'],
      completedTasks: [240],
      skillMastery: { '1.1.1': 80, '1.1.2': 40 },
      dailyXpByDate: { '2026-12-20': 60 },
      cardSrs: {
        'Ф-001:0': { reps: 2, interval: 3, lastReview: '2026-12-19', reviewedAt: 100, lastGrade: 3 },
        'Ф-001:1': { reps: 4, interval: 14, lastReview: '2026-12-21', reviewedAt: 300, lastGrade: 4 },
      },
      noteSrs: {
        'К-001': { step: 2, interval: 7, lastReview: '2026-12-20', reviewCount: 3 },
      },
      bugReports: [{ timestamp: 't1', context: '#/path', text: 'err' }],
    };

    const incoming = {
      updatedAt: 2000,
      xp: 350,
      streak: 8,
      bestStreak: 6,
      selectedEchelon: 'junior',
      readNotes: ['К-003'],
      reviewedDecks: ['Ф-002'],
      completedTasks: [241],
      skillMastery: { '1.1.1': 60, '1.1.2': 90 },
      dailyXpByDate: { '2026-12-20': 90, '2026-12-21': 30 },
      cardSrs: {
        'Ф-001:0': { reps: 3, interval: 7, lastReview: '2026-12-21', reviewedAt: 200, lastGrade: 4 },
        'Ф-001:1': { reps: 1, interval: 1, lastReview: '2026-12-18', reviewedAt: 50, lastGrade: 2 },
      },
      noteSrs: {
        'К-001': { step: 1, interval: 3, lastReview: '2026-12-19', reviewCount: 2 },
        'К-003': { step: 0, interval: 1, lastReview: '2026-12-21', reviewCount: 1 },
      },
      bugReports: [
        { timestamp: 't1', context: '#/path', text: 'err' },
        { timestamp: 't2', context: '#/cards', text: 'err2' },
      ],
    };

    const merged = mergeProgressStates(base, incoming);
    assert.equal(JSON.stringify(merged).includes('\uFFFD'), false);
    assert.equal(merged.xp, 500);
    assert.equal(merged.streak, 8);
    assert.equal(merged.bestStreak, 8);
    assert.equal(merged.selectedEchelon, 'junior');
    assert.deepEqual(merged.readNotes, ['К-001', 'К-002', 'К-003']);
    assert.deepEqual(merged.reviewedDecks, ['Ф-001', 'Ф-002']);
    assert.deepEqual(merged.completedTasks, [240, 241]);
    assert.deepEqual(merged.skillMastery, { '1.1.1': 80, '1.1.2': 90 });
    assert.deepEqual(merged.dailyXpByDate, { '2026-12-20': 90, '2026-12-21': 30 });
    assert.equal(merged.cardSrs['Ф-001:0'].interval, 7);
    assert.equal(merged.cardSrs['Ф-001:1'].interval, 14);
    assert.equal(merged.cardRatings['Ф-001:0'], 4);
    assert.equal(merged.noteSrs['К-001'].step, 2);
    assert.equal(merged.noteSrs['К-003'].step, 0);
    assert.equal(merged.bugReports.length, 2);
  });

  it('mergeIdeStatusMaps, mergeIdeDraftMaps, safeParseJsonObj и canonicalProgressSignature работают детерминированно', () => {
    const ideStatus = mergeIdeStatusMaps({ 1: 'attempted', 2: 'solved' }, { 1: 'mastered', 2: 'attempted', 3: 'attempted' });
    assert.deepEqual(ideStatus, { 1: 'mastered', 2: 'mastered', 3: 'attempted' });

    const drafts = mergeIdeDraftMaps({ 1: 'print(1)' }, { 1: '   ', 2: 'print(2)' });
    assert.deepEqual(drafts, { 1: 'print(1)', 2: 'print(2)' });

    assert.deepEqual(safeParseJsonObj('{"a":1}'), { a: 1 });
    assert.equal(safeParseJsonObj('[1,2]'), null);
    assert.equal(safeParseJsonObj('{broken'), null);

    const sig1 = canonicalProgressSignature({ b: 2, a: 1, updatedAt: 111, lastRoute: '/a' });
    const sig2 = canonicalProgressSignature({ a: 1, b: 2, updatedAt: 999, lastRoute: '/b' });
    assert.equal(sig1, sig2);
  });

  it('mergeProgressStates сохраняет более свежие UI-настройки pathViewMode и theme', () => {
    const newerLocal = { updatedAt: 5000, pathViewMode: 'pro', theme: 'light', pathNodeStyle: 'paw' };
    const olderBackup = { updatedAt: 1000, pathViewMode: 'game', theme: 'dark', pathNodeStyle: 'button' };
    const merged = mergeProgressStates(newerLocal, olderBackup);
    assert.equal(merged.pathViewMode, 'pro');
    assert.equal(merged.theme, 'light');
    assert.equal(merged.pathNodeStyle, 'paw');
  });
});
