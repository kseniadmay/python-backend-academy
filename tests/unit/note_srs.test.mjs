import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { state } = await import('../../standards/src/app/core/store.js');
const { addDaysToDateKey, dateIsoKey } = await import('../../standards/src/app/core/time_and_streak.js');
const { ALL_NOTES_COMBINED } = await import('../../standards/src/app/domain/tracks.js');
const {
  applyNoteReview,
  computeNoteThermodynamicDelta,
  getNoteSrsInfo,
  registerNoteInitialRead,
} = await import('../../standards/src/app/domain/note_srs.js');

describe('domain/note_srs.js — лестница 1/3/7/21/30 и термодинамика конспектов', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    ALL_NOTES_COMBINED['К-001'] = {
      id: 'К-001',
      title: 'К-001: Базовый синтаксис',
      steps: [{ title: 'Шаг 1', html: '<p>Текст</p>' }],
    };
    state.readNotes = [];
    state.noteSrs = {};
    state.cardSrs = {};
    state.cardRatings = {};
    state.xp = 0;
    runtimeCache.noteSrsStatsMemo = null;
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
  });

  afterEach(() => {
    clearPendingSaveTimer(runtimeCache);
  });

  it('registerNoteInitialRead ставит конспект на ступень 0 (интервал 1 день)', () => {
    registerNoteInitialRead('К-001');
    const today = dateIsoKey();
    assert.ok(state.readNotes.includes('К-001'));
    assert.equal(state.noteSrs['К-001'].step, 0);
    assert.equal(state.noteSrs['К-001'].interval, 1);
    assert.equal(state.noteSrs['К-001'].dueDate, addDaysToDateKey(today, 1));
  });

  it('computeNoteThermodynamicDelta возвращает 0 при сбросе и строго easy > pass', () => {
    registerNoteInitialRead('К-001');
    assert.equal(computeNoteThermodynamicDelta('К-001', 'reset'), 0);
    assert.equal(computeNoteThermodynamicDelta('К-001', 1), 0);
    const passDelta = computeNoteThermodynamicDelta('К-001', 'pass');
    const easyDelta = computeNoteThermodynamicDelta('К-001', 'easy');
    assert.ok(passDelta >= 2);
    assert.ok(easyDelta > passDelta);
  });

  it('applyNoteReview продвигает конспект по лестнице 1 -> 3 -> 7 -> 21 -> 30 и корректно обрабатывает сброс', () => {
    registerNoteInitialRead('К-001');

    // pass: step 0 -> 1 (3 дн)
    applyNoteReview('К-001', 'pass');
    assert.equal(state.noteSrs['К-001'].step, 1);
    assert.equal(state.noteSrs['К-001'].interval, 3);
    assert.equal(state.noteSrs['К-001'].mastered, false);

    // easy: step 1 -> 3 (21 дн)
    applyNoteReview('К-001', 'easy');
    assert.equal(state.noteSrs['К-001'].step, 3);
    assert.equal(state.noteSrs['К-001'].interval, 21);

    // reset: возврат на step 0 с penaltyLevel=1 и errorTriggered=true
    applyNoteReview('К-001', false);
    assert.equal(state.noteSrs['К-001'].step, 0);
    assert.equal(state.noteSrs['К-001'].interval, 1);
    assert.equal(state.noteSrs['К-001'].penaltyLevel, 1);
    assert.equal(state.noteSrs['К-001'].errorTriggered, true);

    // Делаем dueDate сегодняшним -> getNoteSrsInfo должен видеть isDue=true (триггер ошибки)
    state.noteSrs['К-001'].dueDate = dateIsoKey();
    const dueInfo = getNoteSrsInfo('К-001');
    assert.equal(dueInfo.isDue, true);
    assert.equal(dueInfo.penaltyLevel, 1);
    // При penaltyLevel > 0 nextInterval остаётся на текущей ступени (1 дн)
    assert.equal(dueInfo.nextInterval, 1);

    // После успешного pass штраф снимается
    applyNoteReview('К-001', 'pass');
    assert.equal(state.noteSrs['К-001'].penaltyLevel, 0);
    assert.equal(state.noteSrs['К-001'].errorTriggered, false);
  });
});
