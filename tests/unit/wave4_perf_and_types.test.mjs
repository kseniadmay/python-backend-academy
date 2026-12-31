/**
 * Unit-тесты Волны 4A: проверка O(1)-индексов и согласованности статистики SRS.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

const storage = installMemoryStorage();
const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { state } = await import('../../standards/src/app/core/store.js');
const { addDaysToDateKey, dateIsoKey } = await import('../../standards/src/app/core/time_and_streak.js');
const { IDE_TASKS, IDE_TASKS_BY_ID } = await import('../../standards/src/app/core/py_runtime.js');
const { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED, PY_SKILLS_BY_ID } = await import(
  '../../standards/src/app/domain/tracks.js'
);
const { getSkillFreshnessStatus } = await import('../../standards/src/app/domain/tracks_echelon_meta.js');
const { boostNoteCardsIntoSrsQueue } = await import('../../standards/src/app/domain/note_resolvers.js');
const { getPracticeDailyLimit, getPracticeSrsStats } = await import('../../standards/src/app/domain/practical_srs.js');

describe('Волна 4A — O(1)-индексы и однопроходная статистика SRS', () => {
  it('getSkillFreshnessStatus кэширует свежесть карточек и инвалидирует при смене stateRevision', () => {
    clearPendingSaveTimer(runtimeCache);
    storage.clear();
    const sid = '__TEST_FRESH_SKILL__';
    const fid = '__TEST_FRESH_DECK__';
    const today = dateIsoKey();
    const tomorrow = addDaysToDateKey(today, 1);
    const yesterday = addDaysToDateKey(today, -1);

    PY_SKILLS_BY_ID[sid] = { id: sid, title: 'Тест', fIds: [fid], kIds: [], taskIds: [] };
    try {
      state.cardSrs = {
        [`${fid}:0`]: { reps: 1, interval: 3, ease: 2.5, lapses: 0, lastReview: today, dueDate: tomorrow },
        [`${fid}:1`]: { reps: 1, interval: 1, ease: 2.5, lapses: 0, lastReview: yesterday, dueDate: yesterday },
      };
      runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
      const s1 = getSkillFreshnessStatus(sid);
      assert.equal(s1.theoryScore, 50);

      state.cardSrs = {
        [`${fid}:0`]: { reps: 2, interval: 7, ease: 2.5, lapses: 0, lastReview: today, dueDate: tomorrow },
        [`${fid}:1`]: { reps: 2, interval: 7, ease: 2.5, lapses: 0, lastReview: today, dueDate: tomorrow },
      };
      runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
      const s2 = getSkillFreshnessStatus(sid);
      assert.equal(s2.theoryScore, 100);
    } finally {
      delete PY_SKILLS_BY_ID[sid];
      state.cardSrs = {};
    }
  });

  it('boostNoteCardsIntoSrsQueue приоритизирует exactStepKeys поверх sameNoteKeys через кэш-индекс', () => {
    clearPendingSaveTimer(runtimeCache);
    storage.clear();
    const noteId = '__TEST_BOOST_NOTE__';
    const deckId = '__TEST_BOOST_DECK__';
    ALL_NOTES_COMBINED[noteId] = { id: noteId, title: 'Тест', steps: [{ title: '0', html: '' }, { title: '1', html: '' }] };
    ALL_DECKS_COMBINED[deckId] = {
      cards: [
        { q: 'Q0?', a: 'A0', noteId, noteStepIndex: 0 },
        { q: 'Q1?', a: 'A1', noteId, noteStepIndex: 0 },
        { q: 'Q2?', a: 'A2', noteId, noteStepIndex: 0 },
        { q: 'Q3?', a: 'A3', noteId, noteStepIndex: 2 },
      ],
    };
    state.cardSrs = {};
    try {
      const boostedCount = boostNoteCardsIntoSrsQueue(noteId, null, 2);
      assert.equal(boostedCount, 3);
      assert.ok(state.cardSrs[`${deckId}:3`], 'карточка точного шага должна попасть в буст первой');
    } finally {
      delete ALL_NOTES_COMBINED[noteId];
      delete ALL_DECKS_COMBINED[deckId];
      state.cardSrs = {};
    }
  });

  it('getPracticeSrsStats согласует totalDue и availableToday с dailyLimit и reviewedToday', () => {
    clearPendingSaveTimer(runtimeCache);
    storage.clear();
    const prevTasks = IDE_TASKS.slice();
    const today = dateIsoKey();
    const freshTs = Date.now();
    const tIds = [99001, 99002, 99003, 99004];
    for (const tid of tIds) {
      const obj = { id: tid, title: `Task ${tid}`, topic: 'Python Core', tier: 'start' };
      IDE_TASKS.push(obj);
      IDE_TASKS_BY_ID[tid] = obj;
    }
    state.taskSrs = {
      '99001': { reps: 1, interval: 1, ease: 2.5, lapses: 0, due: today, lastReviewed: null, reviewedAt: freshTs },
      '99002': { reps: 1, interval: 1, ease: 2.5, lapses: 0, due: today, lastReviewed: null, reviewedAt: freshTs },
      '99003': { reps: 1, interval: 1, ease: 2.5, lapses: 0, due: today, lastReviewed: null, reviewedAt: freshTs },
      '99004': { reps: 1, interval: 1, ease: 2.5, lapses: 0, due: today, lastReviewed: null, reviewedAt: freshTs },
    };
    state.practiceDailyLimit = 3;
    try {
      const stats = getPracticeSrsStats('all');
      const limit = getPracticeDailyLimit();
      assert.equal(limit, 3);
      assert.ok(stats.totalDue >= 4);
      assert.equal(stats.availableToday, Math.min(stats.totalDue, Math.max(0, limit - stats.reviewedToday)));
    } finally {
      IDE_TASKS.length = 0;
      IDE_TASKS.push(...prevTasks);
      for (const tid of tIds) delete IDE_TASKS_BY_ID[tid];
      state.taskSrs = {};
      state.practiceDailyLimit = 0;
    }
  });
});
